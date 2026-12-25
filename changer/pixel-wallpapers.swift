// Plays the scenes, moving, behind the desktop icons on every connected screen, and shows the next one at 8:00 and 20:00.
// Which scene is due depends only on the clock, so a sleeping or restarted Mac never loses its place.
// Every scene repeats after 24 seconds, so it is drawn once, recorded, and then only replayed. That keeps the battery cost low.
// The matching still picture is set as the real wallpaper underneath, so the menu bar and Mission Control agree with it.
//   pixel-wallpapers                              play (start.sh runs this at login)
//   pixel-wallpapers --when "2026-12-26 19:59"    only print which picture would be due then
//   pixel-wallpapers --from "2026-12-26 07:59:50" play as if it were that time, to try out a change
//   pixel-wallpapers --measure                    only print what each scene costs to record and to play
//   pixel-wallpapers --snapshot <folder>          only save what each screen would show
//   kill -USR1 <pid>                              write what it is doing to the log
import AppKit
import JavaScriptCore
import Compression
import IOSurface

let root = URL(fileURLWithPath: Bundle.main.executablePath!).resolvingSymlinksInPath().deletingLastPathComponent().deletingLastPathComponent()
let pictures = root.appendingPathComponent("wallpapers"), state = root.appendingPathComponent("changer/last-shown.plist")
let args = CommandLine.arguments
let framesPerSecond = 20.0, lowPowerFramesPerSecond = 10.0

setvbuf(stdout, nil, _IOLBF, 0)
let stamp: DateFormatter = { let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd HH:mm:ss"; return f }()
func log(_ m: String) { print(stamp.string(from: Date()), m) }

var ahead: TimeInterval = 0
if let i = args.firstIndex(of: "--from") { guard args.count > i + 1, let d = stamp.date(from: args[i + 1]) else { print("use --from \"2026-12-26 07:59:50\""); exit(1) }; ahead = d.timeIntervalSinceNow }

// ---- which picture is due: two slots a day, counted from the evening of 25 December 2026
func slot(_ now: Date) -> Int {
    let cal = Calendar(identifier: .gregorian), start = cal.date(from: DateComponents(year: 2026, month: 12, day: 25))!
    let days = cal.dateComponents([.day], from: start, to: cal.startOfDay(for: now)).day!, hour = cal.component(.hour, from: now)
    return days * 2 + (hour >= 20 ? 1 : hour >= 8 ? 0 : -1) - 1
}
func names() -> [String] { ((try? FileManager.default.contentsOfDirectory(atPath: pictures.path)) ?? []).filter { $0.hasSuffix(".png") }.map { String($0.dropLast(4)) }.sorted() }
func due(_ s: Int) -> String? { let n = names(); return n.isEmpty ? nil : n[((s % n.count) + n.count) % n.count] }

// ---- one scene, drawn by the same code as the gallery
final class Scene {
    let width: Int, height: Int, seconds: Double, wide: Int?
    private let js: JSContext, draw: JSValue, pixels: JSValue
    static func sources(_ name: String) -> [URL] { ["engine.js", "wide.js", "scenes/\(name).js"].map { root.appendingPathComponent($0) } }
    init?(_ name: String) {
        guard let js = JSContext() else { return nil }
        js.exceptionHandler = { _, e in log("\(name): \(e?.toString() ?? "script error")") }
        for url in Scene.sources(name) {
            guard let code = try? String(contentsOf: url, encoding: .utf8) else { return nil } // a picture you added yourself has no scene, so it stays still
            js.evaluateScript(code, withSourceURL: url)
        }
        guard let made = js.evaluateScript("(() => { const s = PX.scenes[0], g = s.build(), out = new Uint8ClampedArray(PX.W * PX.H * 4); return { out, draw: u => { g.frame(u, out); return true; }, w: PX.W, h: PX.H, loop: PX.LOOP, wide: PX.WIDE[s.id] ?? null }; })()"),
              made.isObject, let draw = made.objectForKeyedSubscript("draw"), let pixels = made.objectForKeyedSubscript("out"), let v = made.objectForKeyedSubscript("wide") else { return nil }
        self.js = js; self.draw = draw; self.pixels = pixels; wide = v.isNumber ? Int(v.toInt32()) : nil
        width = Int(made.objectForKeyedSubscript("w").toInt32()); height = Int(made.objectForKeyedSubscript("h").toInt32()); seconds = made.objectForKeyedSubscript("loop").toDouble()
    }
    // u runs from 0 to 1 over the loop
    func frame(_ u: Double) -> UnsafeRawPointer? { draw.call(withArguments: [u])?.toBool() == true ? JSObjectGetTypedArrayBytesPtr(js.jsGlobalContextRef, pixels.jsValueRef, nil).map { UnsafeRawPointer($0) } : nil }
}

// ---- a recorded loop: the first frame, then only what changes from each frame to the next, ending back at the first
final class Loop {
    static let folder = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("local.pixel-wallpapers")
    private static let magic: UInt32 = 0x50584C32, headerWords = 5
    let name: String, width: Int, height: Int, count: Int, wide: Int?, bytes: Int
    private let data: Data, starts: [Int], picture: UnsafeMutablePointer<UInt32>, change: UnsafeMutablePointer<UInt32>, words: Int
    private var at = 0, surfaces: [IOSurface] = [], turn = 0

    // reuse the recording unless the drawing code is newer
    static func ready(_ name: String) -> Loop? {
        let file = folder.appendingPathComponent("\(name).loop")
        func date(_ u: URL) -> Date? { (try? FileManager.default.attributesOfItem(atPath: u.path))?[.modificationDate] as? Date }
        guard let made = date(file) else { return nil }
        for u in Scene.sources(name) + [Bundle.main.executableURL!] { guard let d = date(u), d < made else { return nil } }
        return Loop(name, file)
    }
    static func record(_ name: String) -> Loop? {
        guard let s = Scene(name) else { return nil }
        let n = s.width * s.height, count = Int(s.seconds * framesPerSecond), size = n * 4
        let first = UnsafeMutablePointer<UInt32>.allocate(capacity: n), before = UnsafeMutablePointer<UInt32>.allocate(capacity: n), diff = UnsafeMutablePointer<UInt32>.allocate(capacity: n), now = UnsafeMutablePointer<UInt32>.allocate(capacity: n), room = size + 65536, packed = UnsafeMutablePointer<UInt8>.allocate(capacity: room)
        defer { first.deallocate(); before.deallocate(); diff.deallocate(); now.deallocate(); packed.deallocate() }
        var sizes: [UInt32] = [], body = Data()
        func pack(_ p: UnsafeMutablePointer<UInt32>) -> Bool { let k = compression_encode_buffer(packed, room, UnsafeRawPointer(p).assumingMemoryBound(to: UInt8.self), size, nil, COMPRESSION_LZ4); if k > 0 { sizes.append(UInt32(k)); body.append(packed, count: k) }; return k > 0 }
        for i in 0...count {
            if i == count { now.update(from: first, count: n) } else { // red and blue swap places: the order graphics chips like
                guard let f = s.frame(Double(i) / Double(count))?.assumingMemoryBound(to: UInt32.self) else { return nil }
                for k in 0..<n { let c = f[k]; now[k] = c & 0xFF00FF00 | (c & 0xFF) << 16 | (c >> 16) & 0xFF }
            }
            if i == 0 { first.update(from: now, count: n); before.update(from: now, count: n); guard pack(first) else { return nil }; continue }
            for k in 0..<n { diff[k] = now[k] ^ before[k] }
            before.update(from: now, count: n); guard pack(diff) else { return nil }
        }
        let head: [UInt32] = [magic, UInt32(s.width), UInt32(s.height), UInt32(count), s.wide.map { UInt32($0) } ?? .max] + sizes, file = folder.appendingPathComponent("\(name).loop")
        do { try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true); try (head.withUnsafeBytes { Data($0) } + body).write(to: file, options: .atomic) } catch { log("\(name): \(error.localizedDescription)"); return nil }
        return Loop(name, file)
    }
    // recording runs in a helper that quits afterwards, so the player itself stays small
    static func recordInHelper(_ name: String) -> Loop? {
        let p = Process(); p.executableURL = Bundle.main.executableURL; p.arguments = ["--record", name]
        do { try p.run() } catch { log("\(name): \(error.localizedDescription)"); return nil }
        p.waitUntilExit(); return p.terminationStatus == 0 ? ready(name) : nil
    }
    // keep only the scene on screen
    static func tidy(keep name: String) { for f in (try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)) ?? [] where f.pathExtension == "loop" && f.lastPathComponent != "\(name).loop" { try? FileManager.default.removeItem(at: f) } }

    private init?(_ name: String, _ file: URL) {
        guard let d = try? Data(contentsOf: file, options: .alwaysMapped), d.count > Loop.headerWords * 4 else { return nil }
        func word(_ i: Int) -> Int { d.withUnsafeBytes { Int($0.loadUnaligned(fromByteOffset: i * 4, as: UInt32.self)) } }
        let w = word(1), h = word(2), n = word(3)
        guard word(0) == Int(Loop.magic), (1...4096).contains(w), (1...4096).contains(h), (1...100_000).contains(n), d.count > (Loop.headerWords + n + 1) * 4 else { return nil }
        var o = [(Loop.headerWords + n + 1) * 4]; for i in 0...n { o.append(o[i] + word(Loop.headerWords + i)) }
        guard o.last == d.count else { return nil }
        self.name = name; data = d; starts = o; width = w; height = h; count = n; words = w * h; bytes = d.count; wide = word(4) == Int(UInt32.max) ? nil : word(4)
        picture = .allocate(capacity: w * h); change = .allocate(capacity: w * h)
        guard unpack(0, picture) else { return nil }
    }
    deinit { picture.deallocate(); change.deallocate() }
    private func unpack(_ i: Int, _ to: UnsafeMutablePointer<UInt32>) -> Bool { data.withUnsafeBytes { compression_decode_buffer(UnsafeMutableRawPointer(to).assumingMemoryBound(to: UInt8.self), words * 4, $0.baseAddress!.assumingMemoryBound(to: UInt8.self) + starts[i], starts[i + 1] - starts[i], nil, COMPRESSION_LZ4) == words * 4 } }

    func advance(_ steps: Int) -> Bool {
        for _ in 0..<steps { guard unpack(at + 1, change) else { return false }; for k in 0..<words { picture[k] ^= change[k] }; at = (at + 1) % count }
        return true
    }
    // the frame as shared graphics memory, so the graphics chip does the scaling and colour matching for every screen
    func surface() -> IOSurface? {
        if surfaces.isEmpty { surfaces = (0..<4).compactMap { _ in
            let s = IOSurface(properties: [.width: width, .height: height, .bytesPerElement: 4, .pixelFormat: 0x42475241]); if let s, let c = CGColorSpace(name: CGColorSpace.sRGB)?.copyPropertyList() { IOSurfaceSetValue(s, kIOSurfaceColorSpace, c) }; return s } }
        for _ in surfaces.indices { turn = (turn + 1) % surfaces.count; if !surfaces[turn].isInUse { break } }
        guard !surfaces.isEmpty else { return nil }; let s = surfaces[turn]
        s.lock(options: [], seed: nil); defer { s.unlock(options: [], seed: nil) }
        for y in 0..<height { memcpy(s.baseAddress + y * s.bytesPerRow, picture + y * width, width * 4) }
        return s
    }
    func image() -> CGImage? {
        CGDataProvider(data: Data(bytes: picture, count: words * 4) as CFData).flatMap { CGImage(width: width, height: height, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: width * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.noneSkipFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue), provider: $0, decode: nil, shouldInterpolate: false, intent: .defaultIntent) }
    }
    // where the whole scene goes so that it fills a screen (y runs upwards); wide screens keep the same rows as wallpapers/wide
    // art pixels cover a whole number of screen pixels when that is within 2%, so their edges stay sharp
    func frame(filling size: CGSize, dots: CGFloat) -> CGRect {
        let w = Double(width), h = Double(height), exact = max(size.width / w, size.height / h) * dots, whole = exact.rounded(.up), k = whole / exact < 1.02 ? whole / dots : exact / dots, over = h * k - size.height
        let share = size.width / size.height > 1.65 ? Double((wide ?? 112) + 2) / 228 : 0.5, offTheTop = (over * share * dots).rounded() / dots
        return CGRect(x: ((size.width - w * k) / 2 * dots).rounded() / dots, y: size.height + offTheTop - h * k, width: w * k, height: h * k)
    }
}

// ---- the stills underneath
func setStills(_ name: String, _ slot: Int) {
    var shown = (NSDictionary(contentsOf: state) as? [String: Int]) ?? [:]
    for screen in NSScreen.screens {
        guard let id = (screen.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? NSNumber)?.uint32Value, let u = CGDisplayCreateUUIDFromDisplayID(id)?.takeRetainedValue() else { continue }
        let key = CFUUIDCreateString(nil, u)! as String; if shown[key] == slot { continue }
        let wide = pictures.appendingPathComponent("wide/\(name).png"), isWide = screen.frame.width / screen.frame.height > 1.65
        let file = isWide && FileManager.default.fileExists(atPath: wide.path) ? wide : pictures.appendingPathComponent("\(name).png")
        do { try NSWorkspace.shared.setDesktopImageURL(file, for: screen, options: [.imageScaling: NSImageScaling.scaleProportionallyUpOrDown.rawValue, .allowClipping: true]); shown[key] = slot }
        catch { log("\(screen.localizedName): \(error.localizedDescription)") }
    }
    (shown as NSDictionary).write(to: state, atomically: true)
}

func pictureLayer(_ size: CGSize, _ dots: CGFloat, _ scene: Loop?, _ image: Any?) -> CALayer {
    let l = CALayer(); l.frame = scene?.frame(filling: size, dots: dots) ?? CGRect(origin: .zero, size: size); l.magnificationFilter = .nearest; l.minificationFilter = .nearest; l.contentsGravity = .resize
    l.contents = image; l.actions = ["contents": NSNull()]; return l
}

// ---- the player
final class Player: NSObject, NSApplicationDelegate {
    struct Pane { let window: NSWindow; var layer: CALayer }
    var panes: [Pane] = [], scene: Loop?, last: Any?, current: Int?, loading = false, busy = false
    var asleep = false, locked = false, away = false, frames = 0, shown = 0.0, activity: NSObjectProtocol?, clock: DispatchSourceTimer?, rate = 0.0, signalSource: DispatchSourceSignal?
    let artist = DispatchQueue(label: "artist", qos: .utility), recorder = DispatchQueue(label: "recorder", qos: .utility)

    func applicationDidFinishLaunching(_ n: Notification) {
        let nc = NotificationCenter.default, ws = NSWorkspace.shared.notificationCenter, dn = DistributedNotificationCenter.default()
        nc.addObserver(forName: NSApplication.didChangeScreenParametersNotification, object: nil, queue: .main) { _ in self.layOut(); if let n = self.scene?.name, let s = self.current { setStills(n, s) } }
        nc.addObserver(forName: NSWindow.didChangeOcclusionStateNotification, object: nil, queue: .main) { _ in self.pace() }
        nc.addObserver(forName: .NSProcessInfoPowerStateDidChange, object: nil, queue: .main) { _ in self.pace() }
        for (name, set) in [(NSWorkspace.screensDidSleepNotification, { self.asleep = true }), (NSWorkspace.screensDidWakeNotification, { self.asleep = false }), (NSWorkspace.sessionDidResignActiveNotification, { self.away = true }), (NSWorkspace.sessionDidBecomeActiveNotification, { self.away = false })] as [(Notification.Name, () -> Void)] {
            ws.addObserver(forName: name, object: nil, queue: .main) { _ in set(); self.refresh(); self.pace() }
        }
        ws.addObserver(forName: NSWorkspace.didWakeNotification, object: nil, queue: .main) { _ in self.refresh() }
        dn.addObserver(forName: Notification.Name("com.apple.screenIsLocked"), object: nil, queue: .main) { _ in self.locked = true; self.pace() }
        dn.addObserver(forName: Notification.Name("com.apple.screenIsUnlocked"), object: nil, queue: .main) { _ in self.locked = false; self.refresh(); self.pace() }
        let minute = Timer.scheduledTimer(withTimeInterval: 30, repeats: true) { _ in self.refresh() }; minute.tolerance = 10
        signal(SIGUSR1, SIG_IGN); signalSource = DispatchSource.makeSignalSource(signal: SIGUSR1, queue: .main)
        signalSource!.setEventHandler { log("status: \(self.scene?.name ?? "still picture"), \(self.rate > 0 ? "playing at \(Int(self.rate)) a second" : "paused"), \(self.frames) frames so far, visible on \(self.panes.filter { $0.window.occlusionState.contains(.visible) }.count) of \(self.panes.count) screens") }; signalSource!.resume()
        layOut(); refresh()
    }

    func layOut() {
        panes.forEach { $0.window.orderOut(nil) }
        panes = NSScreen.screens.map { screen in
            let w = NSWindow(contentRect: screen.frame, styleMask: .borderless, backing: .buffered, defer: false)
            w.isReleasedWhenClosed = false; w.level = NSWindow.Level(Int(CGWindowLevelForKey(.desktopIconWindow)) - 1); w.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
            w.ignoresMouseEvents = true; w.hasShadow = false; w.isOpaque = true; w.backgroundColor = .black; w.animationBehavior = .none; w.canHide = false; w.setFrame(screen.frame, display: false)
            let v = NSView(frame: CGRect(origin: .zero, size: screen.frame.size)); v.layer = CALayer(); v.wantsLayer = true; w.contentView = v
            let l = pictureLayer(screen.frame.size, screen.backingScaleFactor, scene, last); v.layer!.addSublayer(l)
            if scene != nil { w.orderFront(nil) }
            return Pane(window: w, layer: l)
        }
        pace()
    }

    func refresh() {
        let s = slot(Date() + ahead); guard s != current, !loading, let name = due(s) else { return }
        loading = true; if scene == nil { setStills(name, s) }
        recorder.async { // the first time a scene comes up this takes a few seconds; the one before it keeps playing meanwhile
            let next = Loop.ready(name) ?? Loop.recordInHelper(name), first = next?.surface(); Loop.tidy(keep: name)
            DispatchQueue.main.async {
                self.loading = false; self.current = s; self.scene = next; self.last = first; setStills(name, s); log("showing \(name)\(next == nil ? " (still)" : "") on \(self.panes.count) screen(s)")
                for i in self.panes.indices {
                    guard let next, let host = self.panes[i].window.contentView?.layer else { self.panes[i].window.orderOut(nil); continue }
                    let old = self.panes[i].layer, l = pictureLayer(host.bounds.size, self.panes[i].window.screen?.backingScaleFactor ?? 1, next, first); host.insertSublayer(l, below: old); self.panes[i].layer = l
                    CATransaction.begin(); CATransaction.setAnimationDuration(old.contents == nil ? 0 : 2); CATransaction.setCompletionBlock { old.removeFromSuperlayer() }; old.opacity = 0; CATransaction.commit()
                    self.panes[i].window.orderFront(nil)
                }
                self.pace()
            }
        }
    }

    // play only while somebody can see it
    func pace() {
        let seen = scene != nil && !asleep && !locked && !away && panes.contains { $0.window.occlusionState.contains(.visible) }
        let want = !seen ? 0 : ProcessInfo.processInfo.isLowPowerModeEnabled ? lowPowerFramesPerSecond : framesPerSecond
        if want == rate { return }; rate = want; clock?.cancel(); clock = nil
        if want == 0 { if let a = activity { ProcessInfo.processInfo.endActivity(a); activity = nil }; return }
        if activity == nil { activity = ProcessInfo.processInfo.beginActivity(options: .userInitiatedAllowingIdleSystemSleep, reason: "moving wallpaper") }
        let t = DispatchSource.makeTimerSource(queue: .main); t.schedule(deadline: .now(), repeating: 1 / want, leeway: .milliseconds(8)); t.setEventHandler { [weak self] in self?.tick() }; t.resume(); clock = t
    }

    func tick() {
        guard !busy, let s = scene else { return }; let now = ProcessInfo.processInfo.systemUptime, due = (now - shown) * framesPerSecond; guard due > 0.5 else { return }
        let steps = due > 10 ? 1 : max(1, Int(due.rounded())); shown = due > 10 ? now : shown + Double(steps) / framesPerSecond; busy = true // skip ahead if macOS was late, carry on from the same place after a pause
        artist.async {
            let image = s.advance(steps) ? s.surface() : nil
            DispatchQueue.main.async {
                self.busy = false; guard s === self.scene, let image else { return }
                self.last = image; self.frames += 1; CATransaction.begin(); CATransaction.setDisableActions(true)
                for p in self.panes where p.window.occlusionState.contains(.visible) { p.layer.contents = image }
                CATransaction.commit()
            }
        }
    }
}

// ---- commands
if let i = args.firstIndex(of: "--when") {
    stamp.dateFormat = "yyyy-MM-dd HH:mm"
    guard args.count > i + 1, let d = stamp.date(from: args[i + 1]), let n = due(slot(d)) else { print("use --when \"2026-12-26 19:59\""); exit(1) }
    print(n); exit(0)
}
if let i = args.firstIndex(of: "--record"), args.count > i + 1 { exit(Loop.record(args[i + 1]) == nil ? 1 : 0) } // used by the player itself
if args.contains("--measure") {
    let pick = args.last!.hasPrefix("--") ? names() : names().filter { $0.contains(args.last!) }
    for n in pick { let t = Date(); guard let l = Loop.record(n) else { print(n, "FAILED"); continue }; let made = Date(); var ok = 0; for _ in 0..<l.count { if l.advance(1), l.surface() != nil { ok += 1 } }
        print(n.padding(toLength: 22, withPad: " ", startingAt: 0), String(format: "recorded in %.1f s, %.0f MB, plays at %.2f ms a frame, %d of %d frames", made.timeIntervalSince(t), Double(l.bytes) / 1e6, Date().timeIntervalSince(made) * 1000 / Double(l.count), ok, l.count)) }
    exit(0)
}
if let i = args.firstIndex(of: "--snapshot"), args.count > i + 1 {
    guard let n = due(slot(Date())), let l = Loop.ready(n) ?? Loop.record(n), l.advance(60), let im = l.image() else { print("FAILED"); exit(1) }
    for (k, screen) in NSScreen.screens.enumerated() { let z = screen.frame.size, c = CGContext(data: nil, width: Int(z.width), height: Int(z.height), bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!; c.interpolationQuality = .none; c.draw(im, in: l.frame(filling: z, dots: screen.backingScaleFactor))
        try! NSBitmapImageRep(cgImage: c.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: args[i + 1]).appendingPathComponent("\(n)-screen\(k + 1).png")) }
    exit(0)
}
let app = NSApplication.shared, player = Player(); app.setActivationPolicy(.accessory); app.delegate = player; app.run()
