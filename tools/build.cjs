'use strict';
// Release output contains no original source or maps. Use the compiler AST to
// shorten bound identifiers without touching property keys, literals or Luau.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
let ts;try{ts=require('typescript')}catch{ts=require(path.join(cp.execSync('npm root -g',{encoding:'utf8'}).trim(),'typescript'))}
const root=path.resolve(__dirname,'..'),src=path.join(root,'src'),dist=path.join(root,'dist');
fs.mkdirSync(dist,{recursive:true});
function build(filename,output){
 const full=path.join(src,filename);
 const program=ts.createProgram([full],{allowJs:true,checkJs:false,noEmit:true,target:ts.ScriptTarget.ES2022,lib:['lib.es2022.d.ts','lib.dom.d.ts','lib.webworker.d.ts']});
 const checker=program.getTypeChecker(),file=program.getSourceFile(full),symbols=new Map(),reserved=new Set();
 function gather(n){if(ts.isIdentifier(n))reserved.add(n.text);ts.forEachChild(n,gather)}gather(file);
 let next=0;function declare(n){if((ts.isVariableDeclaration(n)||ts.isParameter(n)||ts.isFunctionDeclaration(n))&&n.name&&ts.isIdentifier(n.name)){const sym=checker.getSymbolAtLocation(n.name);if(sym&&!symbols.has(sym)){let name;do{name='_$'+(next++).toString(36)}while(reserved.has(name));symbols.set(sym,name);}}ts.forEachChild(n,declare)}declare(file);
 const result=ts.transform(file,[context=>{
 const f=context.factory;
 function visit(n){
  if(filename==='engine.js'&&ts.isCallExpression(n)&&ts.isIdentifier(n.expression)){
   const args=Array.from(n.arguments);
   if(n.expression.text==='report'&&args.length>=3){args[2]=f.createVoidExpression(f.createNumericLiteral(0));return ts.visitEachChild(f.updateCallExpression(n,n.expression,n.typeArguments,args),visit,context);}
   if(n.expression.text==='progress'&&args.length>=2){return ts.visitEachChild(f.updateCallExpression(n,n.expression,n.typeArguments,args.slice(0,1)),visit,context);}
  }
  if(ts.isShorthandPropertyAssignment(n)){
   const name=symbols.get(checker.getShorthandAssignmentValueSymbol(n));
   if(name)return f.createPropertyAssignment(f.createIdentifier(n.name.text),f.createIdentifier(name));
  }
  if(ts.isIdentifier(n)){
   const p=n.parent;
   if(p&&((ts.isPropertyAccessExpression(p)&&p.name===n)||(ts.isPropertyAssignment(p)&&p.name===n)||(ts.isBindingElement(p)&&p.propertyName===n)))return n;
   const name=symbols.get(checker.getSymbolAtLocation(n));if(name)return f.createIdentifier(name);
  }
  return ts.visitEachChild(n,visit,context);
 }
 return n=>ts.visitNode(n,visit);
 }]);
 const code=ts.createPrinter({removeComments:true,newLine:ts.NewLineKind.LineFeed}).printFile(result.transformed[0]);result.dispose();
 // Remove indentation outside template strings only through the AST printer.
 fs.writeFileSync(output,code);
 console.log(`${filename}: renamed ${symbols.size} identifiers`);
}
for(const f of ['index.html','convert.html','style.css','favicon.svg'])fs.copyFileSync(path.join(src,f),path.join(dist,f));
fs.copyFileSync(path.join(src,'signature.f32'),path.join(dist,'signature.bin'));
for(const f of ['app.js','engine.js'])build(f,path.join(dist,f));
// Optional diagnostic workspace is explicitly separate and never deployable.
if(process.argv.includes('--debug')){
 const dev=path.join(root,'dev');fs.mkdirSync(dev,{recursive:true});
 for(const f of ['index.html','convert.html','style.css','favicon.svg','signature.bin','core.wasm'])fs.copyFileSync(path.join(dist,f),path.join(dev,f));
 fs.copyFileSync(path.join(src,'app.js'),path.join(dev,'app.js'));
 fs.writeFileSync(path.join(dev,'engine.js'),fs.readFileSync(path.join(src,'engine.js'),'utf8').replace('/*DEV_TRACE*/','console.debug("[resona]",phase,p,detail);'));
}
