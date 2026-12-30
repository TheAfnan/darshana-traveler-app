// Run the unmodified eSpeak NG CLI in a short-lived worker. The two URLs point
// to versioned assets on this site. Only the WAV leaves the worker.
import runtime from 'espeak-ng/dist/espeak-ng.js?url'
import binary from 'espeak-ng/dist/espeak-ng.wasm?url'

self.onmessage=async({data}:{data:{text:string,language:'hi'|'en'}})=>{
  try{
    const {default:run}=await import(/* @vite-ignore */ runtime)
    const instance=await run({
      locateFile:()=>binary,
      arguments:['-v',data.language,'-s','150','-w','speech.wav','-b','1','--',data.text],
      print:()=>{},printErr:()=>{}
    })
    const bytes:Uint8Array=instance.FS.readFile('speech.wav')
    if(bytes.length<=44)throw Error()
    self.postMessage(bytes.buffer,{transfer:[bytes.buffer]})
  }catch{
    self.postMessage(null)
  }
}
