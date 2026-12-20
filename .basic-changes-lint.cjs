const { ESLint }=require('eslint');
const {execFileSync}=require('node:child_process');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8', windowsHide:true});
const files=git('diff','--name-only','--','src').trim().split(/\r?\n/);
const lint=new ESLint();
const messages=({messages})=>messages.map(x=>x.ruleId+' '+x.message);
(async()=>{
let introduced=0;
for(const filePath of files) {
 const [current]=await lint.lintFiles([filePath]);
 const [base]=await lint.lintText(git('show','HEAD:'+filePath),{filePath});
 const prev=messages(base);
 const fresh=messages(current).filter(m=>!prev.includes(m));
 if(fresh.length)console.log(filePath,fresh);
 introduced+=fresh.length;
}
console.log('New diagnostics',introduced);
})();
