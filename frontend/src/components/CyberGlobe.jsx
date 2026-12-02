import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export const CyberGlobe = () => {
    const containerRef = useRef(null);

    useEffect(() => {
        if (!containerRef.current) return;

        const container = containerRef.current;
        const width = container.clientWidth || 420;
        const height = container.clientHeight || 420;

        // 1. Scene, Camera, Renderer
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.z = 240;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Əsas Qlobus Qrupu
        const globeGroup = new THREE.Group();
        scene.add(globeGroup);

        // 2. Daxili Tünd Nüvə (Arxa tərəfi gizlətmək və dərinlik üçün)
        const innerSphereGeo = new THREE.SphereGeometry(78, 32, 32);
        const innerSphereMat = new THREE.MeshBasicMaterial({
            color: 0x060b10,
            transparent: true,
            opacity: 0.9,
        });
        const innerSphere = new THREE.Mesh(innerSphereGeo, innerSphereMat);
        globeGroup.add(innerSphere);

        // 3. Kiber Qlobus Qəfəsi (Wireframe Grid)
        const wireframeGeo = new THREE.WireframeGeometry(new THREE.SphereGeometry(80, 26, 26));
        const wireframeMat = new THREE.LineBasicMaterial({
            color: 0x00f2fe,
            transparent: true,
            opacity: 0.2,
        });
        const wireframe = new THREE.LineSegments(wireframeGeo, wireframeMat);
        globeGroup.add(wireframe);

        // 4. Parlaq Kiber Nöqtələr (Fibonacci sphere distribution)
        const dotsCount = 1800;
        const positions = new Float32Array(dotsCount * 3);
        const radius = 80.5;

        for (let i = 0; i < dotsCount; i++) {
            const phi = Math.acos(1 - (2 * (i + 0.5)) / dotsCount);
            const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);

            positions[i * 3] = radius * Math.cos(theta) * Math.sin(phi);
            positions[i * 3 + 1] = radius * Math.sin(theta) * Math.sin(phi);
            positions[i * 3 + 2] = radius * Math.cos(phi);
        }

        const dotsGeo = new THREE.BufferGeometry();
        dotsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const dotsMat = new THREE.PointsMaterial({
            color: 0x00f2fe,
            size: 1.6,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
        });
        const dots = new THREE.Points(dotsGeo, dotsMat);
        globeGroup.add(dots);

        // 5. Kiber Hücum Yayları (Attack Arcs)
        const createArc = (lat1, lon1, lat2, lon2, colorHex) => {
            const toVec = (lat, lon, r) => {
                const phi = (90 - lat) * (Math.PI / 180);
                const theta = (lon + 180) * (Math.PI / 180);
                return new THREE.Vector3(
                    -r * Math.sin(phi) * Math.cos(theta),
                    r * Math.cos(phi),
                    r * Math.sin(phi) * Math.sin(theta)
                );
            };

            const p1 = toVec(lat1, lon1, 80);
            const p2 = toVec(lat2, lon2, 80);
            const mid = p1.clone().add(p2).multiplyScalar(0.5);
            const distance = p1.distanceTo(p2);
            mid.setLength(80 + distance * 0.35);

            const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
            const points = curve.getPoints(40);
            const curveGeo = new THREE.BufferGeometry().setFromPoints(points);
            const curveMat = new THREE.LineBasicMaterial({
                color: colorHex,
                transparent: true,
                opacity: 0.85,
                blending: THREE.AdditiveBlending,
            });
            return new THREE.Line(curveGeo, curveMat);
        };

        // Kiber hücum traektoriyaları
        globeGroup.add(createArc(40.4, 49.8, 50.1, 8.6, 0x00f2fe));   // Bakı -> Frankfurt
        globeGroup.add(createArc(50.1, 8.6, 40.7, -74.0, 0xff3366));  // Frankfurt -> NY (Kritik)
        globeGroup.add(createArc(40.7, -74.0, 1.3, 103.8, 0x00f2fe)); // NY -> Sinqapur
        globeGroup.add(createArc(1.3, 103.8, 35.6, 139.6, 0x00f2fe)); // Sinqapur -> Tokio
        globeGroup.add(createArc(40.4, 49.8, 35.6, 139.6, 0xffb800)); // Bakı -> Tokio (Xəbərdarlıq)

        // 6. Siçan ilə Fırlatma İdarəetməsi (Mouse Drag)
        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };

        const onMouseDown = (e) => {
            isDragging = true;
            previousMousePosition = { x: e.clientX, y: e.clientY };
        };

        const onMouseMove = (e) => {
            if (!isDragging) return;
            const deltaX = e.clientX - previousMousePosition.x;
            const deltaY = e.clientY - previousMousePosition.y;

            globeGroup.rotation.y += deltaX * 0.005;
            globeGroup.rotation.x += deltaY * 0.005;

            previousMousePosition = { x: e.clientX, y: e.clientY };
        };

        const onMouseUp = () => {
            isDragging = false;
        };

        container.addEventListener("mousedown", onMouseDown);
        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mouseup", onMouseUp);

        // 7. Animasiya Dövrəsi (Avtomatik Fırlanma)
        let animationFrameId;
        const animate = () => {
            if (!isDragging) {
                globeGroup.rotation.y += 0.0035;
            }
            renderer.render(scene, camera);
            animationFrameId = requestAnimationFrame(animate);
        };
        animate();

        // 8. Təmizləmə
        return () => {
            cancelAnimationFrame(animationFrameId);
            container.removeEventListener("mousedown", onMouseDown);
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseup", onMouseUp);
            if (container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
            renderer.dispose();
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="w-[420px] h-[420px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
        />
    );
};
