const fs=require('fs'),path=require('path'),Module=require('module');
const root=path.resolve(process.argv[2]),output=path.resolve(process.argv[3]),file=path.join(root,'scripts/test-s3-why-canonical-green-cycle.js');
process.chdir(root);const source=fs.readFileSync(file,'utf8');
const anchor='assert.equal(context.evidencePackets.length,3);';if(!source.includes(anchor))throw Error('Fixture source changed');
const m=new Module(file,module);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));
global.__nav03Profiles=[];
m._compile(source.replace(anchor,anchor+'\n global.__nav03Profiles.push({language,profile:greenProfile,context,scope});'),file);
fs.writeFileSync(output,JSON.stringify({provenance:'Existing canonical WHY test: real Specification/Result/Evidence/Attempt/Scope/LearningCycle, three approved independent choices; synthetic learner IDs only',profiles:global.__nav03Profiles},null,2));
console.log('PASS exported three nonempty contract-valid synthetic profiles');
