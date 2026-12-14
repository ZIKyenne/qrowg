// Le site avec l'environnement du banc, sur un vrai build (cache et revalidation
// comme en production) :
//   node e2e/bancReel/site.mjs build    construit
//   node e2e/bancReel/site.mjs          sert ce qui a été construit
//   node e2e/bancReel/site.mjs dev      mode développement, sans build
import { spawn } from "node:child_process"
import { createRequire } from "node:module"
import { resolve } from "node:path"
import { ENVIRONNEMENT, PORT } from "./environnement.mjs"

const racine = resolve(import.meta.dirname, "../../apps/web")
const mode = process.argv[2] ?? "start"
const arguments_ = mode === "build" ? ["build"] : [mode, "--port", String(PORT)]
const site = spawn(process.execPath, [createRequire(resolve(racine, "package.json")).resolve("next/dist/bin/next"), ...arguments_],
  { cwd: racine, stdio: "inherit", env: { ...process.env, ...ENVIRONNEMENT, NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ""} --import=${new URL("./versLeBanc.mjs", import.meta.url)}`.trim() } })
site.on("exit", code => process.exit(code ?? 1))
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => site.kill(s))
