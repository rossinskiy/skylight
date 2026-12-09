# Skylight

A small self-hosted web proxy. Type an address or a search and the page opens inside the tab, loaded through your own server.

Built on [Scramjet](https://github.com/MercuryWorkshop/scramjet), [libcurl-transport](https://github.com/MercuryWorkshop/libcurl-transport) and [wisp-js](https://github.com/MercuryWorkshop/wisp-js).

## Run

Needs Node.js 20 or newer.

```sh
npm install
npm start
```

Open http://localhost:8080. Set `PORT` to change the port.

## Host it

Service workers need HTTPS everywhere except `localhost`. Put the app behind a reverse proxy with TLS and forward WebSocket upgrades. Example Caddyfile:

```
proxy.example.com {
    reverse_proxy localhost:8080
}
```

GitHub Pages and other static hosts cannot run it, because the Wisp server is a Node process.

## Captchas

The proxy has no captcha of its own. Sites can still show theirs, usually to datacenter IP addresses, and some of those cannot finish inside a proxy. Skylight does not solve or bypass them. Searches use DuckDuckGo, which challenges server addresses less often than Google.

## Notes

- Only ports 80 and 443 are relayed. Private and loopback addresses are blocked.
- There is no password or rate limit. Anyone who has the address can use your server, so share it carefully.
- Edit page text in `build.mjs`, then run `npm run build`.
- Follow the law and the rules of the network you use it on.

## License

AGPL-3.0-only. If you host a modified copy, publish your source.

## Disguise and password

Set `SITE_PASSWORD` and visitors see a houseplant care page. Typing the password into its search box opens the proxy until the browser is closed. Use a password nobody would search for.
