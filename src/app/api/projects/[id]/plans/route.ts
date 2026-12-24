import { auth } from "@/lib/auth"
import { prisma } from "@/db/prisma"
import { validPlan } from "@/lib/campaign"

type Context = {params: Promise<{id:string}>}
async function plans(req:Request, {params}:Context){
  const userId=(await auth())?.user?.id
  if(!userId) return new Response(null,{status:401})
  const {id}=await params
  if(!await prisma.productProject.findFirst({where:{id,userId},select:{id:true}})) return new Response(null,{status:404})
  const tables=await prisma.$queryRaw<{name:string}[]>`SELECT name FROM sqlite_master WHERE type='table' AND name='CampaignPlan'`
  if(!tables.length){
    if(req.method==='GET') return Response.json([],{headers:{'Cache-Control':'no-store'}})
    await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS CampaignPlan (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, projectId TEXT NOT NULL REFERENCES ProductProject(id) ON DELETE CASCADE ON UPDATE CASCADE,
    data TEXT NOT NULL, saved TEXT NOT NULL)`
    await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS CampaignPlan_projectId_seq_idx ON CampaignPlan(projectId, seq)`
  }
  if(req.method==="POST"){
    const data=await req.json().catch(()=>null)
    if(!validPlan(data)) return new Response(null,{status:400})
    await prisma.$executeRaw`INSERT INTO CampaignPlan(projectId,data,saved) VALUES (${id},${JSON.stringify(data)},${new Date().toISOString()})`
  }
  const rows=await prisma.$queryRaw<{data:string,saved:string}[]>`SELECT data,saved FROM CampaignPlan WHERE projectId=${id} ORDER BY seq DESC LIMIT 20`
  return Response.json(rows.map(row=>({saved:row.saved,data:JSON.parse(row.data)})),{headers:{"Cache-Control":"no-store"}})
}
export {plans as GET,plans as POST}
