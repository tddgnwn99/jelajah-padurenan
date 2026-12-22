'use strict';
// Location, actual panorama coordinate, compass heading and image date.
// Street View may snap to newer coverage. Links below do not embed imagery.
const revisited102=[
 ['Rumah hijau',-6.3250784,106.988293,157,'Jan 2019'],
 ['Serambi bengkel',-6.3227056,106.9885873,20,'Mei 2025'],
 ['Warung simpang timur',-6.32342,106.9910335,50,'Jun 2025'],
 ['Parkir Saraswati',-6.3248713,106.9897188,145,'Nov 2018'],
 ['Pagar dan pisang',-6.3222899,106.9885761,80,'Mei 2025'],
 ['Gang praktik bidan',-6.3230442,106.9911641,280,'Panorama'],
 ['Lapangan bundaran',-6.3231804,106.9894622,190,'Mei 2025'],
 ['Taman tenda',-6.3229025,106.9872396,198,'Mei 2025'],
 ['Kanopi tepi danau',-6.3232404,106.9855684,303,'Mei 2025'],
 ['Rumah lengkung',-6.3268463,106.9846629,82,'Mar 2025'],
 ['Simpang batako',-6.3275103,106.9889447,104,'Mar 2025'],
 ['Tembok tertutup daun',-6.3273385,106.9905353,36,'Mar 2025'],
 ['Gang dekat Al-Akbar',-6.3284733,106.9903961,190,'Jul 2026'],
 ['Kios sudut',-6.3245239,106.9924418,135,'Mei 2025'],
 ['Pagar putih',-6.325518,106.9921973,197,'Mei 2025'],
 ['Pagar seng kebun',-6.3271756,106.9915445,255,'Mei 2025'],
 ['Turunan Vida',-6.3231501,106.9845256,101,'Mei 2025'],
 ['Teras selatan',-6.3290981,106.988523,11,'Mar 2025'],
 ['Surya Kencana utara',-6.3213823,106.9895325,206,'Jun 2025'],
 ['Teras krem',-6.3278682,106.9879409,282,'Mar 2025'],
 ['Jambon Margi',-6.3219339,106.9911226,213,'Mei 2025'],
 ['Tirta sisi taman',-6.3231136,106.9865829,82,'Mei 2025'],
 ['Gang pepaya',-6.3257305,106.988124,181,'Feb 2022'],
 ['Rumput Saraswati',-6.3237272,106.9892722,56,'Mei 2025'],
 ['Papan arah',-6.3225397,106.9892766,99,'Jun 2025'],
 ['Teras biru',-6.3270488,106.9856332,289,'Mar 2025'],
 ['Gempol sisi kebun',-6.3261502,106.9901912,151,'Mar 2025']
];
surveyViews9[0]=revisited102[0];
surveyViews9.push(...revisited102.slice(1));
// Two directions along each of 22 additional route checkpoints.
// These are candidate comparisons, not claims of visited panoramas.
for(const [k,f] of [[0,.47],[1,.32],[2,.21],[2,.41],[3,.57],[4,.49],[5,.4],[6,.45],[7,.67],[8,.45],[8,.8],[9,.22],[10,.3],[11,.25],[11,.61],[12,.36],[13,.5],[14,.32],[14,.83],[15,.44],[16,.29],[17,.31]]){
 const [label,,path]=routes102[k],fn=survey(path),s=along10(path).at(-1)*f;
 const [x,z]=fn(s),[a,b]=fn(s+.1),{north,east}=geo9(x,z);
 for(const turn of [0,180]){
  const heading=(375+turn+Math.atan2(a-x,z-b)*180/PI)%360;
  surveyViews9.push([label+' · '+Math.round(s)+' m · '+Math.round(heading)+'°',+(-6.3252614+north/110580).toFixed(7),+(106.9882698+east/110650).toFixed(7),Math.round(heading),'Perkiraan'])
 }
}
const stops102=[
 ['Warung timur','Atap seng dan etalase di persimpangan',2],
 ['Jambon Margi','Rumah hijau limau dan spanduk biru',20],
 ['Surya Kencana utara','Trotoar pohon dan gerbang 2',18],
 ['Gang Al-Akbar','Tembok lengkung dan kebun pisang',12],
 ['Taman Tirta','Tenda putih dan pohon peneduh',7],
 ['Simpang batako','Jalan Kampung Padurenan',10],
 ['Jalan Kecil','Kios di bawah kanopi seng',13],
 ['Turunan Vida','Dari gerbang ke jalur danau',16],
 ['Teras selatan','Rumah berpagarkan tembok putih',17],
 ['Rumah lengkung','Pilar krem dan pagar besi',9],
 ['Gang pagar putih','Jalur timur dengan tiang beton',14],
 ['Simpang sekolah','Bengkel terbuka di utara jembatan',1]
].map(([name,hint,i])=>{
 const c=observation9(34+i);return [name,hint,c.x,c.z,c.yaw,'pin']
});
