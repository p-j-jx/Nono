import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {createRequire} from "node:module"
import ts from "typescript"
import {PrismaLibSql} from "@prisma/adapter-libsql"
import * as campaign from "../src/lib/campaign.ts"

const {PrismaClient}=createRequire(import.meta.url)("../src/generated/prisma/client")

// Run the real handlers against an isolated libSQL database with a test account.
function loadModule(path,dependencies){
  const source=readFileSync(new URL("../"+path,import.meta.url),"utf8")
  const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
  const exports={}
  new Function("exports","require",js)(exports,key=>dependencies[key])
  return exports
}
test("project plans persist independently and portfolio ignores empty records",async()=>{
  const prisma=new PrismaClient({adapter:new PrismaLibSql({url:"file::memory:"})})
  try {
    const deps={"@/lib/auth":{auth:async()=>({user:{id:"test"}})},"@/db/prisma":{prisma},"@/lib/campaign":campaign}
    const route=loadModule("src/app/api/projects/[id]/plans/route.ts",deps)
    const {preparedTypes}=loadModule("src/lib/portfolio.ts",deps)
    await prisma.$executeRaw`CREATE TABLE ProductProject(id TEXT PRIMARY KEY,userId TEXT)`
    await prisma.$executeRaw`INSERT INTO ProductProject VALUES ('p','test'),('other','owner')`
    await prisma.$executeRaw`CREATE TABLE GenerationRecord(projectId TEXT, contentType TEXT, content TEXT,imageUrl TEXT)`
    await prisma.$executeRaw`INSERT INTO GenerationRecord VALUES ('p','title','A',NULL),('p','title','B',NULL),('p','longDesc',' ',NULL),('other','title','C',NULL)`
    const map=await preparedTypes("test")
    assert.equal(map.size,1)
    assert.deepEqual(map.get("p").map(r=>r.contentType),["title"])
    const call=async(id,body)=>route[body?"POST":"GET"](new Request("http://localhost/",body?{method:"POST",body:JSON.stringify(body)}:{}),{params:Promise.resolve({id})})
    assert.deepEqual(await (await call("p")).json(),[])
    assert.equal((await call("other")).status,404)
    assert.equal((await call("other",campaign.sample)).status,404)
    assert.equal((await call("p",{})).status,400)
    assert.equal((await call("p",campaign.sample)).status,200)
    assert.deepEqual((await (await call("p")).json())[0].data,campaign.sample)
  }finally{await prisma.$disconnect()}
})
