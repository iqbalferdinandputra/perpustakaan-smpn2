import {createInterface} from "node:readline/promises";
import {Writable} from "node:stream";
import {spawnSync} from "node:child_process";
import {stdin,stdout} from "node:process";
let hide=false;
const output=new Writable({ write(data,_,done){if(!hide)stdout.write(data);done();} });
const rl=createInterface({input:stdin,output,terminal:true});
rl.on("SIGINT",()=>process.exit(1));
async function main(){
 const username=(await rl.question('Username baru (contoh petugas2): ')).trim();
 const email=(await rl.question('Email petugas: ')).trim();
 const name=(await rl.question('Nama lengkap: ')).trim();
 if(!/^[a-zA-Z0-9._-]{3,60}$/.test(username)||!/^\S+@\S+\.\S+$/.test(email)||!name||name.startsWith('--')||email.startsWith('--'))throw Error('Periksa nama, email dan username.');
 hide=true;
 stdout.write('Sandi baru 12-128 karakter (tidak tampil): ');
 const pw=await rl.question('');
 stdout.write('\nUlangi sandi: ');
 const second=await rl.question('');
 stdout.write('\n');
 rl.close();
 if(pw!==second||pw.length<12||pw.length>128)throw Error('Konfirmasi atau panjang sandi tidak sesuai.');
 const child=spawnSync(process.execPath,['--import','tsx','scripts/create-admin.ts','create','--username',username,'--email',email,'--name',name],{stdio:'inherit',env:{...process.env,NEW_ADMIN_PASSWORD:pw}});
 process.exitCode=child.status??1;
}
main().catch(e=>{rl.close(); console.error(e.message);process.exitCode=1;});
