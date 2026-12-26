"""Anatomy source for the rider: MakeHuman base mesh (c) MakeHuman team, morphed to a slim ~13 year old.
Only head+neck, forearms+hands and lower legs are ever extracted; torso and hips exist as clothing only.
Needs the npm package makehuman-data (base mesh, joints, weights) and targets.npz from the PyPI package makehuman."""
import json, numpy as np, os
MH=os.environ.get('MHDIR','/tmp/claude-0/s/147426593606/scratchpad/mh')
def load(targets):
    d=json.load(open(MH+'/x/package/public/data/models/human_full_size.json'));V=np.array(d['vertices'],np.float64).reshape(-1,3)
    F=np.array(d['faces']).reshape(-1,10);uv=np.array(d['uvs'][0]).reshape(-1,2);assert (F[:,0]==11).all()
    names=[b['name'] for b in d['bones']];W=np.array(d['skinWeights']).reshape(-1,4);I=np.array(d['skinIndices']).reshape(-1,4)
    z=np.load(MH+'/targets.npz')
    for k,w in targets.items():
        i=z['targets/'+k+'.index'].astype(np.int64).ravel();v=z['targets/'+k+'.vector'].astype(np.float64).reshape(-1,3)
        if len(i): V[i]+=v*1e-3*w   # stored as int16 thousandths
    J={k:V[np.array(ix)].mean(0) for k,ix in d['metadata']['joint_pos_idxs'].items()}
    body=F[:,5]==0;return V,F[body][:,1:5],F[body][:,6:10],uv,names,W,I,J
if __name__=='__main__':
    z=np.load(MH+'/targets.npz');ks=[k for k in z.keys() if k.endswith('.vector')];print([k[8:-7] for k in ks if k.startswith('targets/macrodetails/univ')][:12]);print([k[8:-7] for k in ks if '/head/' in k or '/eyes/' in k or '/nose/' in k][:130])
    k=[k for k in ks if 'caucasian-female-child' in k][0];print(k,z[k].dtype,z[k].shape,np.abs(z[k].astype(float)).max())
