#!/usr/bin/env bash
set -euo pipefail
# Stage only public components. Never copy env files, admin routes or server actions.
stage=build/preview
mkdir -p "$stage"/{src/app,src/components,public/images}
cp package.json tsconfig.json next.config.ts "$stage/"
cp src/app/{layout.tsx,estate.css,globals.css,favicon.ico} "$stage/src/app/"
cp src/{site.tsx,links.ts,data.ts} "$stage/src/"
cp src/components/{Navbar,Interactive}.tsx "$stage/src/components/"
cp public/images/homepage{1..5}.webp "$stage/public/images/"
cp 'src/app/[section]/[[...slug]]/page.tsx' "$stage/src/legal.tsx"
for section in privacy terms; do
  mkdir -p "$stage/src/app/$section"
  cat > "$stage/src/app/$section/page.tsx" <<PAGE
import Legal from "@/legal";
export default function Page(){
  return <Legal params={Promise.resolve({section:"$section"})} />;
}
PAGE
done
echo 'export {default} from "@/site";' > "$stage/src/app/page.tsx"
cat > "$stage/src/actions.ts" <<'STUB'
export async function submit(_previous:string, _data:FormData){
  return "Enquiries are disabled in this preview.";
}
STUB
export NEXT_PUBLIC_PREVIEW_PATH="/${1:-saaral-real-estate}"
export SITE_URL=https://anush-sureandren.github.io
unset SUPABASE_URL SUPABASE_PUBLISHABLE_KEY
node_modules/.bin/next build "$stage"
