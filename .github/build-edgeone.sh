#!/bin/sh
set -eu

mkdir -p public
cp ./*.html ./*.css ./*.js favicon.ico apple-touch-icon.png public/
cp -R assets demos public/
node .github/version-assets.cjs public

publish_route() {
    mkdir -p "public/$1"
    sed 's|<head>|<head><base href="../">|' "public/$2" > "public/$1/index.html"
}

publish_route overseas-social project-1.html
publish_route qq-basics project-2.html
publish_route ai-workflow project-3.html
publish_route about about.html
