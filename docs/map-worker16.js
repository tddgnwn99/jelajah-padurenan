// Transfer an inflated map buffer, never a second graph of JS objects.
onmessage=async ({data})=>{
 try{
  const bytes=await new Response(data.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  postMessage(bytes,[bytes])
 }catch{postMessage(null)}
}
