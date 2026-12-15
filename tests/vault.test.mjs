import test from 'node:test';import assert from 'node:assert/strict';import {fictional,encryptDocument,decryptDocument,disclosure,selectedDocument,validateDocument} from '../public/vault.mjs';
const pass='fictional-passphrase-for-demo-only';
test('encrypt/decrypt preserves fictional state; nonce and ciphertext change each time',async()=>{const a=await encryptDocument(fictional,pass),b=await encryptDocument(fictional,pass);assert.notEqual(a.iv,b.iv);assert.notEqual(a.ciphertext,b.ciphertext);assert.deepEqual(await decryptDocument(a,pass),fictional);assert.ok(!JSON.stringify(a).includes('Mira Vale'));});
test('wrong key, tampering, unsafe parameters and nonfiction marker fail closed',async()=>{const a=await encryptDocument(fictional,pass);await assert.rejects(decryptDocument(a,'different-fictional-passphrase'));await assert.rejects(decryptDocument({...a,ciphertext:a.ciphertext.slice(0,8)+'AAAA'+a.ciphertext.slice(12)},pass));await assert.rejects(decryptDocument({...a,iterations:1},pass));assert.throws(()=>validateDocument({...fictional,synthetic:false}));});
test('explicit scoped disclosure excludes vault/key and unselected memories',()=>{const d=disclosure(fictional,['m1']);assert.equal(d.selectedMemories.length,1);assert.equal(d.profile.name,'Mira Vale');assert.ok(!JSON.stringify(d).includes('Design preference'));assert.throws(()=>disclosure(fictional,['unknown']));});

test('unknown fields, duplicate identifiers and hidden key canaries are rejected',()=>{assert.throws(()=>validateDocument({...fictional,masterKey:'canary'}));assert.throws(()=>validateDocument({...fictional,memories:[{...fictional.memories[0],masterKey:'canary'}]}));assert.throws(()=>validateDocument({...fictional,memories:[fictional.memories[0],fictional.memories[0]]}));const d=disclosure(fictional,['m1']);assert.deepEqual(Object.keys(d.selectedMemories[0]).sort(),['confidence','id','source','subject','text']);});

test('encrypted selection reopens only approved memories and disclosed profile details', async () => {
  const original = {
    ...fictional,
    checkpoints: [{id: 'local', text: 'Fictional checkpoint', status: 'reviewed-fictional', source: 'Explicit local review'}],
  };
  const approved = disclosure(original, ['m4']);
  const selected = selectedDocument(original, ['m4']);
  const sealed = await encryptDocument(selected, pass);
  const reopened = await decryptDocument(sealed, pass);
  assert.deepEqual(disclosure(reopened, ['m4']), approved);
  assert.deepEqual(reopened.memories, approved.selectedMemories);
  assert.equal(reopened.profile.identity, '');
  assert.deepEqual(reopened.checkpoints, []);
  assert.deepEqual(reopened.perspectives, []);
  assert.match(reopened.memories[0].text, /event-trays\/recipe\.json$/);
  assert.equal(original.memories.length, 4);
  assert.throws(() => selectedDocument(original, []), /at least one memory/);
});

test('an unsupported version or failed unlock leaves the original fictional selection usable', async () => {
  const selected = selectedDocument(fictional, ['m4']);
  const sealed = await encryptDocument(selected, pass);
  const saved = JSON.stringify(sealed);
  await assert.rejects(decryptDocument({ ...sealed, version: 2 }, pass), /Unknown encrypted envelope/);
  assert.throws(() => validateDocument({ ...selected, version: 2 }), /fictional version-1/);
  await assert.rejects(decryptDocument(sealed, 'another-fictional-passphrase'), /Could not unlock/);
  assert.equal(JSON.stringify(sealed), saved);
  assert.deepEqual(await decryptDocument(sealed, pass), selected);
});
