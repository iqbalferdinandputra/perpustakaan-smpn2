import test from "node:test"
import assert from "node:assert/strict"
import {PrismaClient, Prisma} from "@prisma/client"
import {borrow,settle,late,day,today} from "../src/lib/circulation"
import {randomUUID} from "node:crypto"
test('Hari tempo masih tepat waktu',()=>{
 assert.equal(late(today()),0)
 assert.equal(late(new Date(+today()-2*day)),2)
})
test("Dua unit, kembali sebagian, rusak dan konflik dua petugas",{skip:process.env.RUN_DISPOSABLE_TEST!=="yes"},async()=>{
 if(!process.env.DATABASE_URL?.endsWith('/school_test'))throw Error('Hanya untuk database school_test terpisah')
 const db=new PrismaClient()
 const tx=<T>(fn:(t:Prisma.TransactionClient)=>Promise<T>)=>db.$transaction(fn,{isolationLevel:'ReadCommitted'})
 try{
 const adminId=(await db.admin.findFirstOrThrow()).id
 const m=await db.member.create({data:{memberType:'SISWA',identityNumber:randomUUID(),name:'Anggota uji',className:'VII'}})
 const shelfId=(await db.shelf.findFirstOrThrow()).id,bookId=(await db.book.findFirstOrThrow()).id
 const codes=[randomUUID(),randomUUID()]
 await db.bookCopy.createMany({data:codes.map(copyCode=>({copyCode,shelfId,bookId}))})
 const key=randomUUID()
 const run=()=>tx(t=>borrow(t,adminId,m.id,codes,key))
 const number=await run()
 assert.equal(await run(),number)
 const items=await db.loanItem.findMany({where:{loan:{loanNumber:number}}})
 assert.equal(items.length,2)
 await tx(t=>settle(t,adminId,items[0].id,'BAIK',''))
 await assert.rejects(tx(t=>settle(t,adminId,items[0].id,'BAIK','')))
 assert.equal((await db.loan.findUniqueOrThrow({where:{loanNumber:number}})).status,'SEBAGIAN')
 await tx(t=>settle(t,adminId,items[1].id,'RUSAK','Sampul sobek'))
 assert.equal(await db.bookCopy.count({where:{copyCode:{in:codes},status:'TERSEDIA'}}),1)
 const m2=await db.member.create({data:{memberType:'GURU',identityNumber:randomUUID(),name:'Guru uji'}})
 const races=await Promise.allSettled([m.id,m2.id].map(id=>tx(t=>borrow(t,adminId,id,[items[0].copyCodeSnapshot],randomUUID()))))
 assert.equal(races.filter(r=>r.status==='fulfilled').length,1)
 }finally{await db.$disconnect()}
})
