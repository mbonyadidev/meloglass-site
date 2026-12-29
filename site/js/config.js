/* Site settings - edit here. (Everything in this file is public: never put secrets or tokens in it.) */
window.MELO_CONFIG = {
  directDownload: "",              // put the APK in site/downloads/ and write e.g. "downloads/MeloGlass-1.0.0.1.apk"
                                   // (or a full GitHub Releases link: "https://github.com/USER/REPO/releases/download/v1.0.0.1/MeloGlass.apk")
  mirrors: ["", "", ""],           // up to 3 extra download links
  reviewsEndpoint: "https://api.meloglass.ir",   // Cloudflare Worker (see DEPLOY.md). Leave "" to test locally without a server
  turnstileSiteKey: "0x4AAAAAAHEKksr5wREqCXB1"             // PUBLIC site key of your Cloudflare Turnstile widget (not the secret key)
};
