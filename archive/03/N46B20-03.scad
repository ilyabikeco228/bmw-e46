// N46B20 · 01 · mm · reference KS 40085600, fitment unverified
// Concept only. Crown, grooves, skirts, boss geometry and pin bore assumed.
$fn=180;
bore=84; clearance=0.024; H=50.5; CH=29.5; pinD=20; pinL=50;
R=(bore-clearance)/2; Z=H-CH;
section=false; show_pin=true; pull=0;
module axial(d,l){translate([0,0,Z])rotate([0,90,0])cylinder(d=d,h=l,center=true);}
module piston(){
difference(){
 union(){
 difference(){
 cylinder(r=R,h=H);
 translate([0,0,-1])cylinder(r=37,h=H-6);
 for(s=[-1,1]) translate([s*50,0,14])cube([48,100,34],center=true);
 for(a=[[6,1.3],[10,1.6],[15,2.4]])
 translate([0,0,H-a[0]-a[1]/2])difference(){
 cylinder(r=43,h=a[1]); translate([0,0,-1]) cylinder(r=39,h=a[1]+2);}
 }
 for(s=[-1,1])translate([s*19,0,25])union(){
 cube([14,30,30],center=true);
 translate([0,0,-4])rotate([0,90,0])cylinder(r=15,h=14,center=true);
 }
 translate([0,0,39])cylinder(r=36,h=7);
 }
 axial(pinD,100);
 if(section) translate([0,-50,25])cube(100,center=true);
}}

// 02 • N46 • BMW TIS 11 24. Bore limits 53.600–53.616 and 20.004–20.013.
// All exterior dimensions and L are assumptions. No bolts or complete crankshaft.
L=140; // [125:0.5:160]
angle=45; // [0:1:360]
play=false;
rod_only=false;
W=22;
small=20.008;
big=53.608;
a=play?360*$t:angle;
beta=asin(45*sin(a)/L);
height=45*cos(a)+L*cos(beta);
assert(L>45 && W<24);
module disc(d,w,z){translate([0,0,z])rotate([0,90,0])cylinder(d=d,h=w,center=true);}
module blank(){
 difference(){
 union(){
 disc(32,W,0);
 disc(69,22,-L);
 for(s=[-1,1])hull(){
 translate([0,s*7,-10])cube([15,4,3],center=true);
 translate([0,s*15,26-L])cube([19,5,4],center=true);}
 hull(){
 translate([0,0,-10])cube([6,14,3],center=true);
 translate([0,0,26-L])cube([6,30,4],center=true);}
 for(s=[-1,1])translate([0,s*32,-L])cube([20,10,26],center=true);
 }
 disc(24,40,0);
 disc(big,40,-L);
 for(s=[-1,1])translate([0,s*32,-L])cylinder(d=6,h=50,center=true);
 }}
// 03 • installed shells, idealized. BMW TIS 11 21, STD journal.
journal=49.983;
deltaD=0.050;
shellW=19; // assumed
spread=0; // [0:1:20]
shells_only=false;
inner=journal+deltaD;
assert(inner<big && deltaD>0 && shellW<=22);
module bearings(){
 for(side=[-1,1])color(side>0?"Turquoise":"Goldenrod")
 translate([0,0,shells_only?spread*side:(side<0?-spread:0)])intersection(){
 difference(){disc(big,shellW,-L);disc(inner,shellW+2,-L);}

 translate([0,0,-L+side*40])cube(80,center=true);
 }
 color("LightSteelBlue")disc(journal,26,-L);
}
module rod(){
 bearings();
 if(!shells_only){
 color("SlateGray")intersection(){blank();translate([0,0,100-L])cube(200,center=true);}
 translate([0,0,-2*spread])color("DimGray")intersection(){blank();translate([0,0,-100-L])cube(200,center=true);}
 color("DarkGoldenrod")difference(){disc(24,W,0);disc(small,40,0);}
}
}
translate([0,0,height]){
 if(!rod_only && !shells_only)translate([0,0,-Z]){
 color("silver")piston();
 if(show_pin)color("goldenrod")translate([pull,0,0])difference(){axial(pinD,pinL);axial(12,pinL+2);}
 }
 rotate([beta,0,0])rod();
}
