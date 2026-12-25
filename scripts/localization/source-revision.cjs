'use strict';
// The German walkthroughs were recorded on earlier drawings. Their receipts stay as recorded.
// source-revision.json keeps the recorded hash and the hash of the corrected file in separate fields.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),read=file=>fs.readFileSync(path.join(root,file));
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const correctedAt='2026-12-25';
const samples='/localized-media/de/samples/';
const guides={
 area:{urls:[samples+'area/bodenplatte-aussparungen-uebung.pdf'],recorded:r=>[r.sourceSha256]},
 calibration:{urls:[samples+'takeoff/bodenbelag-uebung.pdf'],recorded:r=>[r.sourceSha256]},
 compare:{urls:[samples+'compare/architektur-revision-a.pdf',samples+'compare/architektur-revision-b.pdf'],recorded:r=>r.sourceHashes},
 markup:{urls:[samples+'markup/x101-koordinationspruefung.pdf'],recorded:r=>[r.sourceHash]},
 ocr:{urls:[samples+'ocr/bestandsplaene-a101-c101.pdf'],recorded:r=>[r.sourceHash]},
 redaction:{urls:[samples+'redaction/pruefplan-schwaerzen.pdf',samples+'redaction/pruefplan-bereinigen.pdf'],
  recorded:()=>{const files=JSON.parse(read('public'+samples+'redaction/export-verification.json')).files;return ['pruefplan-schwaerzen.pdf','pruefplan-bereinigen.pdf'].map(f=>files[f].sha256??files[f]);}}
};
const file=guide=>`public/localized-media/de/guides/${guide}/source-revision.json`;
function expected(guide){
 const receiptBytes=read(`public/localized-media/de/guides/${guide}/verification.json`),receipt=JSON.parse(receiptBytes);
 const {urls,recorded}=guides[guide],hashes=recorded(receipt);assert.equal(hashes.length,urls.length);
 const sources=urls.map((url,i)=>{assert.match(hashes[i],/^[a-f0-9]{64}$/);return {url,recordedSha256:hashes[i],currentSha256:hash(read('public'+url))};});
 assert.ok(sources.every(s=>s.recordedSha256!==s.currentSha256),`${guide}: recorded and current drawing are the same; no revision note is needed`);
 return {locale:'de-DE',correctedAt,receipt:'verification.json',receiptSha256:hash(receiptBytes),sources,currentSourcesTestedInApp:false,
  note:'The drawings were corrected after the recorded run. The receipt, screenshots and exports show the earlier files. The corrected files have not been tested in the app again.'};
}
// Returns the recorded source hashes after checking them against the receipt and the published files.
function checkSourceRevision(guide){
 const revision=JSON.parse(read(file(guide)));
 assert.deepEqual(revision,expected(guide),`Stale source revision record: ${guide}`);
 return revision;
}
if(require.main===module){
 for(const guide of Object.keys(guides))fs.writeFileSync(path.join(root,file(guide)),JSON.stringify(expected(guide),null,2)+'\n');
 console.log(`Recorded corrected source drawings beside ${Object.keys(guides).length} German walkthrough receipts.`);
}
module.exports={checkSourceRevision,guides:Object.keys(guides)};
