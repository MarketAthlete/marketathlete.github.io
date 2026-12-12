(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,69190,e=>{"use strict";let t,n;var i=e.i(90072),o=e.i(8560),a=i;o.O.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new a.wq},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},o._.line={uniforms:a.SP.merge([o.O.common,o.O.fog,o.O.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};class r extends a.Zg{constructor(e){super({type:"LineMaterial",uniforms:a.SP.clone(o._.line.uniforms),vertexShader:o._.line.vertexShader,fragmentShader:o._.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){!0===e!==this.worldUnits&&(this.needsUpdate=!0),!0===e?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){!0===e!==this.dashed&&(this.needsUpdate=!0),!0===e?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(!0===e!==this.alphaToCoverage&&(this.needsUpdate=!0),!0===e?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}}var s=i,l=i;let d=new l.VQ,f=new l.cE;class c extends l.Kx{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry",this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute("position",new l.ki([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute("uv",new l.ki([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return void 0!==t&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),null!==this.boundingBox&&this.computeBoundingBox(),null!==this.boundingSphere&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new l.hC(t,6,1);return this.setAttribute("instanceStart",new l.Zq(n,3,0)),this.setAttribute("instanceEnd",new l.Zq(n,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new l.hC(t,6,1);return this.setAttribute("instanceColorStart",new l.Zq(n,3,0)),this.setAttribute("instanceColorEnd",new l.Zq(n,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new l.nw(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){null===this.boundingBox&&(this.boundingBox=new l.VQ);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;void 0!==e&&void 0!==t&&(this.boundingBox.setFromBufferAttribute(e),d.setFromBufferAttribute(t),this.boundingBox.union(d))}computeBoundingSphere(){null===this.boundingSphere&&(this.boundingSphere=new l.L0),null===this.boundingBox&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(void 0!==e&&void 0!==t){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let i=0;for(let o=0,a=e.count;o<a;o++)f.fromBufferAttribute(e,o),i=Math.max(i,n.distanceToSquared(f)),f.fromBufferAttribute(t,o),i=Math.max(i,n.distanceToSquared(f));this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}}let h=new s.$h,p=new s.cE,u=new s.cE,m=new s.$h,w=new s.$h,y=new s.$h,g=new s.cE,v=new s.nd,x=new s._i,S=new s.cE,M=new s.VQ,b=new s.L0,E=new s.$h;function z(e,t,i){return E.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),E.multiplyScalar(1/E.w),E.x=n/i.width,E.y=n/i.height,E.applyMatrix4(e.projectionMatrixInverse),E.multiplyScalar(1/E.w),Math.abs(Math.max(E.x,E.y))}class A extends s.kE{constructor(e=new c,t=new r({color:0xffffff*Math.random()})){super(e,t),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,i=new Float32Array(2*t.count);for(let e=0,o=0,a=t.count;e<a;e++,o+=2)p.fromBufferAttribute(t,e),u.fromBufferAttribute(n,e),i[o]=0===o?0:i[o-1],i[o+1]=i[o]+p.distanceTo(u);let o=new s.hC(i,2,1);return e.setAttribute("instanceDistanceStart",new s.Zq(o,1,0)),e.setAttribute("instanceDistanceEnd",new s.Zq(o,1,1)),this}raycast(e,i){let o,a,r=this.material.worldUnits,l=e.camera;if(null!==l||r||console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),!1===r&&(0===this.material.resolution.x||0===this.material.resolution.y))return;let d=void 0!==e.params.Line2&&e.params.Line2.threshold||0;t=e.ray;let f=this.matrixWorld,c=this.geometry,h=this.material;if(n=h.linewidth+d,null===c.boundingSphere&&c.computeBoundingSphere(),b.copy(c.boundingSphere).applyMatrix4(f),r)o=.5*n;else{let e=Math.max(l.near,b.distanceToPoint(t.origin));o=z(l,e,h.resolution)}if(b.radius+=o,!1!==t.intersectsSphere(b)){if(null===c.boundingBox&&c.computeBoundingBox(),M.copy(c.boundingBox).applyMatrix4(f),r)a=.5*n;else{let e=Math.max(l.near,M.distanceToPoint(t.origin));a=z(l,e,h.resolution)}M.expandByScalar(a),!1!==t.intersectsBox(M)&&(r?function(e,i){let o=e.matrixWorld,a=e.geometry,r=a.attributes.instanceStart,l=a.attributes.instanceEnd,d=Math.min(a.instanceCount,r.count);for(let a=0;a<d;a++){x.start.fromBufferAttribute(r,a),x.end.fromBufferAttribute(l,a),x.applyMatrix4(o);let d=new s.cE,f=new s.cE;t.distanceSqToSegment(x.start,x.end,f,d),f.distanceTo(d)<.5*n&&i.push({point:f,pointOnLine:d,distance:t.origin.distanceTo(f),object:e,face:null,faceIndex:a,uv:null,uv1:null})}}(this,i):function(e,i,o){let a=i.projectionMatrix,r=e.material.resolution,l=e.matrixWorld,d=e.geometry,f=d.attributes.instanceStart,c=d.attributes.instanceEnd,h=Math.min(d.instanceCount,f.count),p=-i.near;t.at(1,y),y.w=1,y.applyMatrix4(i.matrixWorldInverse),y.applyMatrix4(a),y.multiplyScalar(1/y.w),y.x*=r.x/2,y.y*=r.y/2,y.z=0,g.copy(y),v.multiplyMatrices(i.matrixWorldInverse,l);for(let i=0;i<h;i++){if(m.fromBufferAttribute(f,i),w.fromBufferAttribute(c,i),m.w=1,w.w=1,m.applyMatrix4(v),w.applyMatrix4(v),m.z>p&&w.z>p)continue;if(m.z>p){let e=m.z-w.z,t=(m.z-p)/e;m.lerp(w,t)}else if(w.z>p){let e=w.z-m.z,t=(w.z-p)/e;w.lerp(m,t)}m.applyMatrix4(a),w.applyMatrix4(a),m.multiplyScalar(1/m.w),w.multiplyScalar(1/w.w),m.x*=r.x/2,m.y*=r.y/2,w.x*=r.x/2,w.y*=r.y/2,x.start.copy(m),x.start.z=0,x.end.copy(w),x.end.z=0;let d=x.closestPointToPointParameter(g,!0);x.at(d,S);let h=s.rA.lerp(m.z,w.z,d),u=h>=-1&&h<=1,y=g.distanceTo(S)<.5*n;if(u&&y){x.start.fromBufferAttribute(f,i),x.end.fromBufferAttribute(c,i),x.start.applyMatrix4(l),x.end.applyMatrix4(l);let n=new s.cE,a=new s.cE;t.distanceSqToSegment(x.start,x.end,a,n),o.push({point:a,pointOnLine:n,distance:t.origin.distanceTo(a),object:e,face:null,faceIndex:i,uv:null,uv1:null})}}}(this,l,i))}}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(h),this.material.uniforms.resolution.value.set(h.z,h.w))}}var _=e.i(15827);let U=()=>({pos:[],nrm:[]}),P=(e,t,n=0)=>[e-600,n,t-370];function C(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function D(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}function k(e,t,n,i,o,a,r,s){var l,d;let f=(l=C(n,t),d=C(i,t),[l[1]*d[2]-l[2]*d[1],l[2]*d[0]-l[0]*d[2],l[0]*d[1]-l[1]*d[0]]),c=f[0]*s[0]+f[1]*s[1]+f[2]*s[2]<0,[h,p,u]=c?[t,i,n]:[t,n,i],[m,w,y]=c?[o,r,a]:[o,a,r];e.pos.push(...h,...p,...u),e.nrm.push(...m,...w,...y)}function B(e,t,n,i,o,a){k(e,t,n,i,a,a,a,a),k(e,t,i,o,a,a,a,a)}function I(e,t,n,i,o,a,r,s=e){B(s,[t,a,i],[t,a,r],[o,a,r],[o,a,i],[0,1,0]),B(e,[o,n,i],[o,a,i],[o,a,r],[o,n,r],[1,0,0]),B(e,[t,n,r],[t,a,r],[t,a,i],[t,n,i],[-1,0,0]),B(e,[o,n,r],[o,a,r],[t,a,r],[t,n,r],[0,0,1]),B(e,[t,n,i],[t,a,i],[o,a,i],[o,n,i],[0,0,-1])}function O(e,t,n){e.push(...t,...n)}function L(e,t,n,i,o,a,r,s=!0){for(let l of s?[n+.4,a]:[a])O(e,[t,l,i],[o,l,i]),O(e,[o,l,i],[o,l,r]),O(e,[o,l,r],[t,l,r]),O(e,[t,l,r],[t,l,i]);for(let[s,l]of[[t,i],[o,i],[o,r],[t,r]])O(e,[s,n,l],[s,a,l])}function T(e,t,n,i,o,a=20){for(let r=0;r<a;r+=1){let s=r/a*Math.PI*2,l=(r+1)/a*Math.PI*2;O(e,[t+o*Math.cos(s),n,i+o*Math.sin(s)],[t+o*Math.cos(l),n,i+o*Math.sin(l)])}}function F(e,t,n=.6){for(let i=0;i<t.length-1;i+=1)O(e,P(t[i][0],t[i][1],n),P(t[i+1][0],t[i+1][1],n))}let j=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),R=e=>e*e*(3-2*e),H=(e,t,n)=>e+(t-e)*n,N=e=>e*Math.PI/180;function W(e,t,n,i,o){let a=o*o;return .5*(2*t+(-e+n)*o+(2*e-5*t+4*n-i)*a+a*o*(-e+3*t-3*n+i))}function $(e){let t=new i.ld;return t.setAttribute("position",new i.f5(new Float32Array(e.pos),3)),t.setAttribute("normal",new i.f5(new Float32Array(e.nrm),3)),t.computeBoundingSphere(),t}let q="float chalkGrain = fract( sin( dot( floor( gl_FragCoord.xy / 1.5 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );";function G(e,t,n=!1){let i=new r({color:e,linewidth:t,transparent:!0,dashed:n,dashSize:4,gapSize:9,fog:!0});return i.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace("gl_FragColor = vec4( diffuseColor.rgb, alpha );",`${q}
			gl_FragColor = vec4( diffuseColor.rgb, alpha * ( 0.58 + 0.42 * chalkGrain ) );`)},i}function V(e,t){let n=new A(new c().setPositions(e),t);return t.dashed&&n.computeLineDistances(),n}function X(e,t,n=28){let i={pos:[],nrm:[]};for(let o=0;o<n;o+=1){let a=o/n*Math.PI*2,r=(o+1)/n*Math.PI*2,s=(e,t)=>[Math.cos(t)*e,0,Math.sin(t)*e],l=[s(e,a),s(t,a),s(t,r),s(e,r)];i.pos.push(...l[0],...l[2],...l[1],...l[0],...l[3],...l[2]);for(let e=0;e<6;e+=1)i.nrm.push(0,1,0)}return $(i)}e.s(["build",0,function(e,t,n,a,r){let s,l,d,f,c=new o.T({canvas:e,antialias:!0,alpha:!1,powerPreference:"low-power",failIfMajorPerformanceCaveat:!0});c.outputColorSpace=i.nj;let h=new i.P6;h.background=new i.Es,h.fog=new i.n5(new i.Es,1e3,4e3);let p=new i.zm(30,1,10,8e3),u=function(e){let t=U(),n=U(),i=[],o=[],a=[];for(let[e,o,a,r]of _.H){let s=Math.min(e,a)-4.5,l=Math.max(e,a)+4.5,d=Math.min(o,r)-4.5,f=Math.max(o,r)+4.5;I(t,s-600,0,d-370,l-600,74,f-370,n),L(i,s-600,0,d-370,l-600,74,f-370)}let r=(e,n,i,a,r,s=0)=>{I(t,e-600,s,n-370,e+i-600,s+r,n+a-370),L(o,e-600,s,n-370,e+i-600,s+r,n+a-370,0===s)},s=(e,n,i,a,r=0)=>{!function(e,t,n,i,o,a,r=14){for(let s=0;s<r;s+=1){let l=s/r*Math.PI*2,d=(s+1)/r*Math.PI*2,f=[t+i*Math.cos(l),0,n+i*Math.sin(l)],c=[t+i*Math.cos(d),0,n+i*Math.sin(d)],h=[Math.cos(l),0,Math.sin(l)],p=[Math.cos(d),0,Math.sin(d)],u=D([h[0]+p[0],0,h[2]+p[2]]),m=[f[0],o,f[2]],w=[f[0],a,f[2]],y=[c[0],a,c[2]],g=[c[0],o,c[2]];k(e,m,w,y,h,h,p,u),k(e,m,y,g,h,p,p,u),k(e,[t,a,n],w,y,[0,1,0],[0,1,0],[0,1,0],[0,1,0])}}(t,e-600,n-370,i,r,a),T(o,e-600,a,n-370,i,16),T(o,e-600,r+.5,n-370,i,16)};for(let[e,n,i]of(r(250,196,150,92,3),[[120,158,19],[182,176,13]]))!function(e,t,n,i,o=0){let a=i+o,r=(e,t)=>{let n=e/8*Math.PI,i=t/14*Math.PI*2;return[Math.sin(n)*Math.cos(i),Math.cos(n),Math.sin(n)*Math.sin(i)]};for(let o=0;o<8;o+=1)for(let s=0;s<14;s+=1){let l=[r(o,s),r(o+1,s),r(o+1,s+1),r(o,s+1)],d=l.map(e=>[t+e[0]*i,a+e[1]*i,n+e[2]*i]),f=D([l[0][0]+l[2][0],l[0][1]+l[2][1],l[0][2]+l[2][2]]);k(e,d[0],d[1],d[2],l[0],l[1],l[2],f),k(e,d[0],d[2],d[3],l[0],l[2],l[3],f)}}(t,e-600,n-370,i),function(e,t,n,i,o,a){let r=(e,r)=>{let s=e/14*Math.PI,l=r/6*Math.PI*2,d=[Math.cos(s),Math.sin(s),0],f=[d[0]*Math.cos(l),d[1]*Math.cos(l),Math.sin(l)];return[[t+d[0]*o+f[0]*a,n+d[1]*o+f[1]*a,i+f[2]*a],f]};for(let t=0;t<14;t+=1)for(let n=0;n<6;n+=1){let[i,o]=r(t,n),[a,s]=r(t+1,n),[l,d]=r(t+1,n+1),[f,c]=r(t,n+1),h=D([o[0]+d[0],o[1]+d[1],o[2]+d[2]]);k(e,i,a,l,o,s,d,h),k(e,i,l,f,o,d,c,h)}}(t,e-600,1.75*i,n-370,.62*i,.17*i),T(o,e-600,.6,n-370,i,18);for(let[e,n]of(O(o,P(86,272,14),P(214,272,14)),[[96,14],[108,10],[192,10],[204,14]])){let i=P(e,272,14);for(let e=0;e<16;e+=1){let t=e/16*Math.PI*2,a=(e+1)/16*Math.PI*2;O(o,[i[0],i[1]+n*Math.cos(t),i[2]+n*Math.sin(t)],[i[0],i[1]+n*Math.cos(a),i[2]+n*Math.sin(a)])}!function(e,t,n,i,o,a=16){for(let r=0;r<a;r+=1){let s=r/a*Math.PI*2,l=(r+1)/a*Math.PI*2,d=[0,Math.cos(s),Math.sin(s)],f=[0,Math.cos(l),Math.sin(l)],c=D([0,d[1]+f[1],d[2]+f[2]]),h=(e,t)=>[e,n+t[1]*o,i+t[2]*o];for(let[o,a]of(k(e,h(t-2.2,d),h(t+2.2,d),h(t+2.2,f),d,d,f,c),k(e,h(t-2.2,d),h(t+2.2,f),h(t-2.2,f),d,f,f,c),[[t+2.2,1],[t-2.2,-1]])){let t=[a,0,0];k(e,[o,n,i],h(o,d),h(o,f),t,t,t,t)}}}(t,i[0],i[1],i[2],n)}for(let[e,t]of(r(530,112,180,58,34),[[544,116],[597,113],[650,116]]))r(e,t,46,5,30,34);for(let e of(s(620,206,15,20),r(1128,96,8,180,56,10),[900,960,1020]))for(let t of[112,160,208])r(e,t,28,30,18);for(let[e,t]of(r(60,424,9,190,52,12),[[132,462],[192,512],[132,566]]))F(o,[[e,t],[e+16,t+16]]),F(o,[[e+16,t],[e,t+16]]);for(let e of(T(o,-362,.6,82,9,14),T(o,-338,.6,234,9,14),F(o,function(e,t,n,i,o=14){let a=[];for(let r=0;r<=o;r+=1){let s=r/o,l=1-s;a.push([l*l*l*e[0]+3*l*l*s*t[0]+3*l*s*s*n[0]+s*s*s*i[0],l*l*l*e[1]+3*l*l*s*t[1]+3*l*s*s*n[1]+s*s*s*i[1]])}return a}([156,470],[210,470],[214,540],[252,546])),F(o,[[240,537],[252,546],[239,553]]),r(450,466,200,84,32),[480,550,620]))for(let t of[448,568])s(e,t,11,19);for(let[e,t]of(r(378,358,92,58,40),[[401,377],[447,377],[401,400],[447,400]]))T(o,e-600,40.6,t-370,9,14);for(let[e,t]of[[346,26],[380,12]])for(let[n,i]of(r(822,e,84,8,2,t),[828,846,864,886].entries()))s(i+5,e+4,4.5,t+2+8+n%2*4,t+2);for(let[e,t,n,i]of _.t)r(e,t-4,n,i-3,24,30);for(let e of(r(1068,420,52,52,22),r(1068,420,52,10,40),s(1036,446,11,18),_.X)){let t=Math.atan2(e.cy,e.cx),n=Math.atan2(e.oy,e.ox);n-t>Math.PI&&(n-=2*Math.PI),t-n>Math.PI&&(n+=2*Math.PI);let i=[];for(let o=0;o<=12;o+=1){let a=t+(n-t)*o/12;i.push([e.hx+e.w*Math.cos(a),e.hy+e.w*Math.sin(a)])}F(a,i,.5)}for(let t of Object.keys(e)){if(!e[t])continue;let n=_.e[t];F(a,[[n.x+16,n.y+16],[n.x+n.w-16,n.y+16],[n.x+n.w-16,n.y+n.h-16],[n.x+16,n.y+n.h-16],[n.x+16,n.y+16]],.5)}return r(_.i.x,_.i.y,_.i.w,_.i.h,30),{iron:t,tops:n,chalk:i,soft:o,dashed:a,floor:{x0:-560,z0:-330,x1:560,z1:330},stove:P(447,377,40)}}(n),m=_.g.map(e=>{let{side:t,steep:n,tall:i=t,nudge:o=[0,0]}=_.R[e],a={side:t,steep:n,tall:i};if("door"===e)return{id:e,look:[0,25],here:[_.o[0]-600,_.o[1]-370],span:[1180,760],...a};if("letterbox"===e){let t=_.i.x+_.i.w/2,n=_.i.y+_.i.h/2;return{id:e,look:[t-30-600,n-110-370],here:[t-600,n+24-370],span:[560,380],...a}}let r=_.e[e],s=_.Y[e].here,l=Math.min(s[1],r.y+r.h-70);return{id:e,look:[r.x+r.w/2+o[0]-600,r.y+r.h/2+o[1]-370],here:[s[0]-600,l-370],span:[Math.max(r.w,230)+70,Math.max(r.h,190)+70],...a}}),w=_.X.map(e=>m.findIndex(t=>t.id===e.room)),y=[],g=e=>(y.push(e),e),v=new i.C9;h.add(v);let x=g(new i.ht({color:"#000"}));x.polygonOffset=!0,x.polygonOffsetFactor=1,x.polygonOffsetUnits=1,v.add(new i.kE(g($(u.iron)),x));let S=g(new i.p$({color:"#fff"}));S.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
${q}
gl_FragColor.rgb *= 0.9 + 0.1 * chalkGrain;`)},v.add(new i.kE(g($(u.tops)),S));let M=g(G("#fff",2)),b=g(G("#fff",1.5)),E=g(G("#fff",1.3,!0));v.add(V(u.chalk,M),V(u.soft,b));let z=V(u.dashed,E);h.add(z);let A=g(new i.ht({color:"#000"}));{let e=u.floor,t={pos:[e.x0,0,e.z0,e.x0,0,e.z1,e.x1,0,e.z1,e.x0,0,e.z0,e.x1,0,e.z1,e.x1,0,e.z0],nrm:[]};for(let e=0;e<6;e+=1)t.nrm.push(0,1,0);h.add(new i.kE(g($(t)),A))}let C=g(new i.p$({color:"#000",transparent:!0,opacity:0,depthWrite:!1})),Z=new i.kE(g($({pos:[0,0,0,0,0,1,1,0,1,0,0,0,1,0,1,1,0,0],nrm:[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0]})),C);Z.position.y=.3,h.add(Z);let K=new Float32Array(72*_.X.length),Q=new Float32Array(72*_.X.length),J=g(new i.ld);J.setAttribute("position",new i.f5(K,3)),J.setAttribute("normal",new i.f5(Q,3));let Y=new i.kE(J,x);Y.frustumCulled=!1,h.add(Y);let ee=g(G("#fff",1.6)),et=new Float32Array(3*_.X.length*6),en=V(Array.from(et),ee);en.frustumCulled=!1,h.add(en);let ei="",eo=document.createElement("canvas"),ea=g(new i.Nk(eo));ea.colorSpace=i.nj,ea.anisotropy=Math.min(8,c.capabilities.getMaxAnisotropy());let er=g(new i.p$({map:ea,transparent:!0,depthWrite:!1})),es=[];{let e=eo.getContext("2d");eo.width=1024;let n=0,o=0,r=0;for(let i of t){e.font=`${3*i.size}px ${a}`;let t=Math.ceil(e.measureText(i.text).width)+8,s=Math.ceil(3*i.size*1.4);n+t>1024&&(n=0,o+=r,r=0),es.push({u0:n,v0:o,u1:n+t,v1:o+s,w:t/3}),n+=t,r=Math.max(r,s)}eo.height=Math.min(2048,2**Math.ceil(Math.log2(o+r+1)));let s={pos:[],nrm:[]},l=[];t.forEach((e,t)=>{let n=es[t],i=e.x-4/3-600,o=i+n.w,a=e.y-1.02*e.size-370,r=a+(n.v1-n.v0)/3;s.pos.push(i,0,a,i,0,r,o,0,r,i,0,a,o,0,r,o,0,a);for(let e=0;e<6;e+=1)s.nrm.push(0,1,0);let d=eo.height,[f,c,h,p]=[n.u0/1024,1-n.v0/d,n.u1/1024,1-n.v1/d];l.push(f,c,f,p,h,p,f,c,h,p,h,c)});let d=$(s);d.setAttribute("uv",new i.f5(new Float32Array(l),2));let f=new i.kE(g(d),er);f.position.y=.7,h.add(f)}let el=g(new i.p$({color:"#000"})),ed=new i.kE(g(function(){let e={pos:[],nrm:[]},t=[[0,0],[3.2,2],[4.2,5],[3.4,9],[1.6,13],[0,17]];for(let n=0;n<12;n+=1){let i=n/12*Math.PI*2,o=(n+1)/12*Math.PI*2;for(let n=0;n<t.length-1;n+=1){let[a,r]=t[n],[s,l]=t[n+1],d=[[Math.cos(i)*a,r,Math.sin(i)*a],[Math.cos(o)*a,r,Math.sin(o)*a],[Math.cos(o)*s,l,Math.sin(o)*s],[Math.cos(i)*s,l,Math.sin(i)*s]];e.pos.push(...d[0],...d[2],...d[1],...d[0],...d[3],...d[2]);for(let t=0;t<6;t+=1)e.nrm.push(0,1,0)}}return $(e)}()),el);ed.position.set(u.stove[0],u.stove[1]+1.5,u.stove[2]);let ef=g(new i.p$({color:"#000"})),ec=new i.kE(g(X(0,3.4,16)),ef);ec.position.set(u.stove[0],u.stove[1]+1.2,u.stove[2]);let eh=g(new i.p$({color:"#000",map:g(((s=document.createElement("canvas")).width=s.height=128,(d=(l=s.getContext("2d")).createRadialGradient(64,64,0,64,64,64)).addColorStop(0,"rgba(255,255,255,0.9)"),d.addColorStop(.25,"rgba(255,255,255,0.35)"),d.addColorStop(1,"rgba(255,255,255,0)"),l.fillStyle=d,l.fillRect(0,0,128,128),(f=new i.Nk(s)).colorSpace=i.nj,f)),transparent:!0,depthWrite:!1,blending:i.tq})),ep=new i.kE(g($({pos:[-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0],nrm:Array(18).fill(0)})),eh);ep.geometry.setAttribute("uv",new i.f5(new Float32Array([0,0,1,0,1,1,0,0,1,1,0,1]),2)),ep.position.set(u.stove[0],u.stove[1]+9,u.stove[2]),ep.scale.set(34,34,1),v.add(ed,ec),h.add(ep);let eu=new i.SN("#fff",1,0,1.5);eu.position.set(u.stove[0],u.stove[1]+70,u.stove[2]+10);let em=new i.VF("#fff","#000",1),ew=new i.ya("#fff",1);ew.position.set(600,900,500),h.add(eu,em,ew,ew.target);let ey=g(new i.p$({color:"#000"})),eg=g(new i.p$({color:"#000",transparent:!0,opacity:.55,depthWrite:!1})),ev=new i.C9;ev.add(new i.kE(g(X(0,7)),ey),new i.kE(g(X(13,15.5)),eg)),ev.position.y=1,h.add(ev);let ex=1,eS=1,eM=!1,eb=-1,eE=0,ez=r;function eA(e){let n;ez=e;let o=new i.Es(e.ground);h.background.copy(o),h.fog?.color.copy(o);let r=new i.Es(e.ink);S.color.copy(r),M.color.copy(r),ee.color.copy(r),b.color.setStyle(e.inkSoft),E.color.setStyle(e.inkNote),A.color.setStyle(e.surface),x.color.lerpColors(new i.Es(e.surface),r,e.night?.1:.16),el.color.setStyle(e.flame),eh.color.setStyle(e.flame),C.color.setStyle(e.flame),ef.color.setStyle(e.pilot),ey.color.setStyle(e.pilot),eg.color.setStyle(e.pilot),eu.color.setStyle(e.flame),eu.intensity=(e.night?9e3:1500)*(e.high?1.45:1),em.color.setStyle(e.night?e.inkNote:"#ffffff"),em.groundColor.setStyle(e.ground),em.intensity=e.night?.6:1.6,ew.color.setStyle(e.night?e.inkSoft:"#fff6ea"),ew.intensity=e.night?.22:1.5,ew.position.set(e.night?-300:900,700,e.night?600:300),ep.visible=!0,eh.opacity=e.night?e.high?.95:.75:.18,(n=eo.getContext("2d")).clearRect(0,0,eo.width,eo.height),n.textBaseline="alphabetic",t.forEach((t,i)=>{let o=es[i];n.font=`${3*t.size}px ${a}`,n.fillStyle="ink"===t.tone?e.ink:"note"===t.tone?e.inkNote:e.flame,n.fillText(t.text,o.u0+4,o.v0+3*t.size*1.02)}),ea.needsUpdate=!0}function e_(e){let t=m.length,n=j(e,0,t-1),i=Math.min(t-2,Math.floor(n)),o=R(j((n-i-.14)/.72)),a=e=>m[j(e,0,t-1)],r=a(i-1),s=a(i),l=a(i+1),d=a(i+2);return{i,g:o,lx:W(r.look[0],s.look[0],l.look[0],d.look[0],o),lz:W(r.look[1],s.look[1],l.look[1],d.look[1],o),hx:W(r.here[0],s.here[0],l.here[0],d.here[0],o),hz:W(r.here[1],s.here[1],l.here[1],d.here[1],o),side:H(eM?s.tall:s.side,eM?l.tall:l.side,o),steep:H(s.steep,l.steep,o),sw:H(s.span[0],l.span[0],o),sd:H(s.span[1],l.span[1],o)}}function eU(e){if(.001>Math.abs(e-eb))return;eb=e;let t=eS*(1+.24*e);p.aspect=ex/t,e>0?p.setViewOffset(ex,t,0,t/2-eS*(.5-.12*e),ex,eS):p.clearViewOffset()}function eP(e,t,n,i=0){let o=Math.tan(N(15)),a=Math.abs(Math.cos(N(i))),r=Math.abs(Math.sin(N(i))),s=eS*(1+.24*Math.max(0,eb)),l=eS*(eM?.9-.26*Math.max(0,eb):.86),d=ex*(eM?.94:.92);return Math.max(((e*r+t*a)*Math.sin(N(n))+74*Math.cos(N(n)))*s/(2*o*l),(e*a+t*r)*s/(2*o*d))}return eA(r),{count:m.length,draw:function(e,t){let i=performance.now();eU(eM?R(j(1.6*e)):0);let o=e_(e),a=R(j(t)),r=eM?m[0].tall:m[0].side,s=H(89.4,o.steep,a),l=H(r,o.side,a),d=H(0,o.lx,a),f=H(0,o.lz,a),u=H(eP(1220,780,89.4,r),eP(o.sw,o.sd,o.steep,o.side),a),y=Math.cos(N(s));p.position.set(d+Math.sin(N(l))*y*u,Math.sin(N(s))*u,f+Math.cos(N(l))*y*u),p.lookAt(d,0,f),p.near=Math.max(10,.2*u),p.far=4*u,p.updateProjectionMatrix(),h.fog&&(h.fog.near=.95*u,h.fog.far=2.6*u);let g=Math.max(.002,R(j((t-.05)/.7)));v.scale.set(1,g,1);let x=H(m[0].here[0],o.hx,a),S=H(m[0].here[1],o.hz,a);ev.position.set(x,1,S);let M=m[o.g<.5?o.i:o.i+1],b=1-2*Math.abs(o.g-(o.g<.5?0:1)),E=M.id in _.e?_.e[M.id]:null;E&&a>.99?(Z.position.set(E.x-600,.3,E.y-370),Z.scale.set(E.w,1,E.h),C.opacity=(ez.night?.1:.08)*(ez.high?1.5:1)*R(j(b))):C.opacity=0;let z=_.X.map((t,i)=>{var o;let a,r,s,l=1-j(Math.abs(e-w[i])/.8);return o=n[t.room]?1:R(l),a=Math.atan2(-t.cy,t.cx),(r=Math.atan2(-t.oy,t.ox))-a>Math.PI&&(r-=2*Math.PI),a-r>Math.PI&&(r+=2*Math.PI),(s=r+(a-r)*.7)+(r-s)*o}),A=z.map(e=>e.toFixed(3)).join()+g.toFixed(3);if(A!==ei){ei=A,_.X.forEach((e,t)=>{var n,i;let o,a,r,s,l,d,f,c,h,p,u,m,w;return et.set((n=z[t],i=72*t,o=U(),a=e.w-4,r=68*g,s=Math.cos(n),l=Math.sin(n),d=e.hx-600,f=e.hy-370,c=[s,0,-l],h=[2*l,0,2*s],p=(e,t,n)=>[d+c[0]*e+h[0]*n,t,f+c[2]*e+h[2]*n],m=[-(u=[h[0]/2,0,h[2]/2])[0],0,-u[2]],B(o,p(0,0,1),p(0,r,1),p(a,r,1),p(a,0,1),u),B(o,p(0,0,-1),p(0,r,-1),p(a,r,-1),p(a,0,-1),m),B(o,p(a,0,-1),p(a,r,-1),p(a,r,1),p(a,0,1),c),B(o,p(0,r,-1),p(0,r,1),p(a,r,1),p(a,r,-1),[0,1,0]),K.set(o.pos,i),Q.set(o.nrm,i),O(w=[],p(0,0,0),p(0,r,0)),O(w,p(0,r,0),p(a,r,0)),O(w,p(a,r,0),p(a,0,0)),{count:o.pos.length,edges:w}).edges,18*t)}),J.getAttribute("position").needsUpdate=!0,J.getAttribute("normal").needsUpdate=!0;let e=en.geometry.getAttribute("instanceStart").data;e&&(e.array.set(et),e.needsUpdate=!0)}ep.lookAt(p.position.x,p.position.y,p.position.z),ep.visible=g>.3,c.render(h,p),eE=performance.now()-i},size:function(e,t,n){ex=Math.max(1,e),eS=Math.max(1,t),eM=n;let i=Math.min(window.devicePixelRatio||1,2,Math.sqrt(22e5/(ex*eS)));c.setPixelRatio(i),c.setSize(ex,eS,!1),eb=-1,eU(0),p.updateProjectionMatrix()},paint:eA,where:function(e,t){let n=e_(e),i=R(j(t));return[H(m[0].here[0],n.hx,i)+600,H(m[0].here[1],n.hz,i)+370]},get cost(){return eE},dispose(){for(let e of(en.geometry.dispose(),y))e.dispose();c.dispose()}}}],69190)}]);