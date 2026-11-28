Metroidvania Analysis - standalone export

Map sizes of nine metroidvanias plus how their player movement and enemy AI are built, read from the installed game files.

index.html is password protected: the page is AES-GCM encrypted and decrypted in the browser.
The data/, art/ and vendor/ files are not encrypted.

To rebuild after editing the plaintext source (_src/index.html, kept out of git):
  SITE_PASSWORD=... node build.mjs
