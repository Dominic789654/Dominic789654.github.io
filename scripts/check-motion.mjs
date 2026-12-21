import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const read = (file) => fs.readFileSync(new URL("../src/components/"+file+".ts",import.meta.url),"utf8");
const data = async (name) => {
  const code = ts.transpileModule(read(name), {compilerOptions:{target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext}}).outputText;
  return import("data:text/javascript;base64,"+Buffer.from(code).toString("base64"));
};
const {fullPublications} = await data("publicationData");
const {motionStories} = await data("motionStories");
const ids = new Set(fullPublications.map(p=>p.id));
for(const [id,story] of Object.entries(motionStories)){
  assert(ids.has(Number(id)), "Unknown paper "+id);
  assert(story.length===3 && story.every(s=>s.trim()), "Missing caption for "+id);
  for(const [folder,ext] of [["stills","webp"],["clips","mp4"],["films","mp4"]]){
    const file=new URL("../public/motion/"+folder+"/"+id+"."+ext,import.meta.url);
    assert(fs.statSync(file).size>200, file.pathname);
  }
}
const uncovered=fullPublications.filter(p=>!motionStories[p.id]);
console.log(Object.keys(motionStories).length+" paper previews verified. Static fallbacks:",uncovered.map(p=>p.id));
