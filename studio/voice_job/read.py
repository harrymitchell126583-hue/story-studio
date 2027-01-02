# Records one machine's share of a locked voice job. python read.py <job dir> <model dir> <part> <out dir>
# Prints line numbers only, never the words.
import sys,os,json,time,torch,soundfile as sf
J,M,part,out=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; os.makedirs(out,exist_ok=True)
torch.set_num_threads(os.cpu_count()); torch.set_flush_denormal(True)
try:
    from qwen_tts import Qwen3TTSModel
    D=json.load(open(f'{J}/job.json',encoding='utf8')); W=[q for q in D['lines'] if q['part']==part]; t=time.time()
    m=Qwen3TTSModel.from_pretrained(M,device_map='cpu',dtype=torch.float32); print('model ready in',round(time.time()-t),'s, lines',len(W),flush=True); pr={}
    with torch.inference_mode():
        for q in W:
            s=q['voice']
            if s not in pr: r=D['refs'][s]; pr[s]=m.create_voice_clone_prompt(ref_audio=f'{J}/{r["file"]}',ref_text=r['text'])
            k=q.get('take',D['take']); torch.manual_seed(1000*k+q['id']); t=time.time(); w,sr=m.generate_voice_clone(text=q['text'],language='English',voice_clone_prompt=pr[s],max_new_tokens=30+9*len(q['text'].split()))
            sf.write(f'{out}/l{q["id"]:03d}_t{k}.wav',w[0],sr); print('line',q['id'],round(len(w[0])/sr,1),'s in',round(time.time()-t),flush=True)
except Exception as e: print('failed:',type(e).__name__,flush=True); sys.exit(1)
