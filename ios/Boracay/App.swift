import UIKit
import WebKit
import UniformTypeIdentifiers

/// The whole game is a web page bundled inside the app. It is served from the app's own
/// `app://game/` address, so it runs offline and the game's relative file loads keep working.
@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = GameViewController()
        w.backgroundColor = .black
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

/// Hands the bundled game files to the web view.
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    private let root = Bundle.main.url(forResource: "Game", withExtension: nil)!

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        var path = url.path
        if path.isEmpty || path == "/" { path = "/index.html" }
        let file = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
        guard file.path.hasPrefix(root.standardizedFileURL.path),
              let data = try? Data(contentsOf: file) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!)
            task.didFinish()
            return
        }
        let mime = UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        let headers = ["Content-Type": mime, "Content-Length": String(data.count), "Access-Control-Allow-Origin": "*"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

#if DEBUG
final class LogHandler: NSObject, WKScriptMessageHandler {
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { NSLog("GAMEJS %@", String(describing: m.body)) }
}
#endif

final class GameViewController: UIViewController, WKNavigationDelegate {
    private var web: WKWebView!

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleSchemeHandler(), forURLScheme: "app")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = .default()   // keeps high scores between launches
        #if DEBUG
        let js = "window.onerror=function(m,u,l){webkit.messageHandlers.log.postMessage('ERR '+m+' @'+l)};"
          + "['log','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){try{webkit.messageHandlers.log.postMessage(k+' '+[].join.call(arguments,' '))}catch(e){}o.apply(console,arguments)}});"
          + "setTimeout(function(){webkit.messageHandlers.log.postMessage('STATE '+innerWidth+'x'+innerHeight+' load='+!!document.getElementById('load')+' cls='+document.documentElement.className+' three='+(typeof THREE))},6000);"
        config.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController.add(LogHandler(), name: "log")
        #endif

        web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = .black
        web.scrollView.backgroundColor = .black
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsBackForwardNavigationGestures = false
        web.navigationDelegate = self
        #if DEBUG
        if #available(iOS 16.4, *) { web.isInspectable = true }
        #endif
        view = web
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        var query = "app"
        #if DEBUG
        // debug builds only: extra game options for screenshots, e.g. GAMEQ=night
        if let extra = ProcessInfo.processInfo.environment["GAMEQ"], !extra.isEmpty { query += "&" + extra }
        #endif
        web.load(URLRequest(url: URL(string: "app://game/index.html?" + query)!))
    }

    // Links (like the map credits) open in Safari instead of replacing the game.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = action.request.url, url.scheme == "http" || url.scheme == "https" {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    // If iOS ever drops the web page to save memory, load the game again.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
}
