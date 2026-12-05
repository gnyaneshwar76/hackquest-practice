# ClickFix "verification" stager  (PRACTICE PROP - inert, does nothing if run)
# This file is EVIDENCE for the challenge, not a working script.

# $part1 is one half of the XOR key. The other half is hidden where a
# text scraper would not look -- read the page's CSS with your own eyes.
$part1 = "r3dT34m"

# The "stager" would normally fetch + decode a blob. Here the blob is bundled
# below so you can solve it offline. XOR it with ($part1 + <the CSS half>).
$blob = "JFYWPVVdDj43BV4NSyVeFVEeVhAxHRQhMCIIWA0MaB9WKzZ2JxtqcCgcDDV1JigJaHJnPnIjaXtlXG44WwkCCnUCShIXBFxiCwcLOntZBlcNJwAaEEIABWMCAlsiSQ=="

Write-Host "[*] (prop) nothing to execute - decode `$blob to get the flag"
