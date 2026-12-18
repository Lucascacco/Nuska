import {createHash} from 'node:crypto';
import {algorithms,processFrame,defaults} from '../src/engine.js';
import test from 'node:test';
import assert from 'node:assert/strict';
// Byte hashes generated from the unmodified Offline Fonts 3 engine.
const expected={
 'ascii':'beb9a0248ec08fe24207f70ab80aa008c705779578b686566058da014aa1447b',
 'none':'beb9a0248ec08fe24207f70ab80aa008c705779578b686566058da014aa1447b',
 'bayer':'6d97305f48da9b763c0d06a7e16dfc6cf495e244c4348ba9191b2db4177c9064',
 'floyd':'a13a4dcd2fd734436cd4c37d4ef227eb723ef30857177b378e3546d60c32b3a1',
 'atkinson':'f141b2521051939f9ffafa7d24d7ccc9f17b694a64a1b48b6da3416735bc6d7e',
 'ordered':'ca53d72001a9ca0475195fc5ce302438c9284c335973a20a7327d96fa1fd389f',
 'random':'26b3552c4c56c6f71f9773fb33253f1093fd3d671c5e442fc25e363a7dc29d0e',
 'halftone':'b8ea3d6d792db7331270a4f453a1293fee3ee53f8e078a5f200b62ac5578af1a',
 'lines':'4a1bf8dec3c0fb4bb849a6060d8cb39859023f41b5d0b515eeca62e2dab94016',
 'crosshatch':'d60098beb64f2a67f55122e5b5af934bfa25d14edd65f0911977f3e173712469',
 'diamond':'6506ece41d5a1611fd3d3efeaea7285816bde957def07d9c3aac865241b0eb62',
 'rings':'e9e812291a927722abb10b5781250f243d388743d5d9faf332e609369ac35711',
 'wave':'588582dac5f696f9eb0212758e91226b9e66ea377716c91651754ba0c35c8a84',
 'shapes':'8f78676c8c6b9a1a32d2430b1a089e0d873de939ca8e83a47617cb10d57a5641',
 'jarvis':'78e3dd83f30fc5a080b657d45a145b5b98f291a9f64a83d308f4bd55fc1fd8bd',
 'stucki':'fa11ea6c56766b7b536176e40f5a265c7aeb78dd35c0d4d1cd6658f080ec6cdc',
 'burkes':'c1ea0c2d408e5ac3d4ae8b66d63043c459a27acf53f579dbcb1e4fa8420b0842',
 'sierra':'8d2970b3e4351b054bf4ba4303841feb67bc77da7d9c837ed05bcb62613898ed',
 'sierra-lite':'d1b463b2947794e9ace5cacd340322d40b3f177c7162e692f18da8960b48948f',
 'bayer2':'075e7e9c00bd96a8bd2211673e1e235feccff426c3e220199def8f350710c0dd',
 'bayer4':'51eefa52793c6ec520939c7b40a5c8e95f1267c62359d624f28ad25a79636ed4',
 'bayer16':'a06c85fb940d2e41745a43dceffbb8cef500cc319adbe19c61f9f9c50f70dd32',
 'threshold':'8ad20419e0a3ad191c52ce899fb2e38368fd42ab77f6f57dbec67b861608e0ea',
 'hex':'bc3d9e0c576bb040a5f1140c06c305ba05acde982ac55c2a1a9002ac92746335',
 'modulationX':'2de8aa80172ce49dd5703144f54b6b924259c06c90493f0f7d1402b29266c2f2',
 'modulationY':'730719fc0ce48ae868318fb68bfb7050e03b5bc3d71ad8e3c3960889a9779671',
 'cmyk':'f52eb083950dd9afa7a922b5fc34df22ac0009b41ec8e14c13cb931149d84d39',
};
for(const algorithm of Object.keys(expected))test('Raster parity: '+algorithm,()=>{
 const hash=createHash('sha256');
 for(const [w,h] of [[1,1],[1,17],[2,3],[7,2],[63,41]])for(const mode of ['mono','duotone','color','palette']){
  const data=Uint8ClampedArray.from({length:4*w*h},(_,i)=>(i*31+Math.floor(i/7)*91)%256);
  hash.update(processFrame(data,w,h,{...structuredClone(defaults),algorithm,mode,gamma:1.75,brightness:-9,contrast:19,intensity:83}));
 }
 assert.equal(hash.digest('hex'),expected[algorithm]);
});
