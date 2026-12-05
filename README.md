# Lazy AI Chat

A small, responsive, dependency-free chat interface for everyday questions, writing, learning and coding. Uses Groq's OpenAI-compatible API and GPT-OSS 20B or 120B, subject to your account's model availability.

## Usage
Open the GitHub Pages site, enter a newly generated Groq API key, choose a model and start chatting. The key is never committed or included in chat exports. With Remember key on this device selected, it is stored unencrypted in this browser's localStorage and automatically loaded on launch. Disconnect & forget key deletes the saved key. Uncheck Remember to use tab memory only. Requests go directly to api.groq.com. Chats are held in tab memory, with a manual text export. The last 24 messages provide context to the model.

## Security and limits
This static BYOK (bring your own key) edition is for personal, trusted browser use. Locally saved keys can be read by scripts running on the same origin. Only use a trusted device and trusted code. Client-side keys remain accessible to browser developer tools, extensions and potentially compromised devices. Do not share your key or use this as a public shared-key service. Rotate any key exposed in a message or elsewhere. Groq receives your messages and enforces its own model and account policies and limits. API charges may apply. No browsing, email, real-world task execution or permanent memory is provided. If browser CORS or network access blocks Groq, use a separately hosted authenticated server-side proxy with an environment secret; GitHub Pages cannot run that backend. 

## Local preview
Run python -m http.server 8000 in this folder and open http://localhost:8000. No dependencies or build step are required.

## Deployment
GitHub Pages: Settings > Pages > Deploy from a branch > main > / (root).

## Install Lazy AI on your phone
Open the HTTPS GitHub Pages site in Chrome on Android and choose Install app or Add to Home screen in the browser menu. On iPhone use Safari > Share > Add to Home Screen. The app shell works offline after caching, but AI replies require internet and a Groq API key. This is a PWA, not a native APK.
