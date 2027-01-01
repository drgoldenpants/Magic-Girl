export const launchOptions={channel:'chrome',headless:true,args:['--use-gl=angle','--use-angle=metal','--disable-background-timer-throttling','--disable-renderer-backgrounding','--ignore-gpu-blocklist','--mute-audio']};
export const probeWidth=process.env.CAP_PROBE==='1'?1536:0;
