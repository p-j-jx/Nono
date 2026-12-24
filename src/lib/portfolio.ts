import { prisma } from "@/db/prisma"

// Keep potentially large image data and copy versions out of the overview.
export async function preparedTypes(userId:string) {
  const rows=await prisma.$queryRaw<{projectId:string;contentType:string}[]>`
    SELECT DISTINCT r.projectId, r.contentType FROM GenerationRecord r
    JOIN ProductProject p ON p.id=r.projectId WHERE p.userId=${userId}
    AND r.contentType IN ('title','mainImage','adCopy','shortDesc','longDesc','bulletPoints')
    AND (length(trim(r.content))>0 OR (r.contentType='mainImage' AND length(r.imageUrl)>0))`
  const map=new Map<string,{contentType:string;content:string;imageUrl:null}[]>()
  for(const {projectId,contentType} of rows){
    const items=map.get(projectId)??[]
    items.push({contentType,content:"present",imageUrl:null})
    map.set(projectId,items)
  }
  return map
}
