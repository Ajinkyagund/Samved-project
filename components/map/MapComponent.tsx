'use client';

import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Polyline, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icon issue in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapProps {
    zones: any[];
}

function MapUpdater({ center }: { center: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center);
    }, [center, map]);
    return null;
}

export default function MapComponent({ zones }: MapProps) {
    const defaultCenter: [number, number] = [17.6599, 75.9064]; // Solapur Center
    const [showProblemsOnly, setShowProblemsOnly] = useState(false);

    // Filter zones if toggle is active
    const visibleZones = showProblemsOnly
        ? zones.filter(z => z.alerts.some((a: any) => a.status === 'OPEN'))
        : zones;

    return (
        <div style={{ height: '100%', width: '100%', position: 'relative' }}>
            {/* Map Controls Overlay */}
            <div className="absolute top-2 right-2 z-[1000] bg-white dark:bg-gray-800 p-2 rounded shadow-md flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        id="problemToggle"
                        checked={showProblemsOnly}
                        onChange={(e) => setShowProblemsOnly(e.target.checked)}
                        className="w-4 h-4"
                    />
                    <label htmlFor="problemToggle" className="text-xs font-semibold cursor-pointer">Show Problems Only</label>
                </div>

                <div className="h-px bg-gray-200 dark:bg-gray-700 my-1"></div>

                {/* Legend */}
                <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground">Legend</div>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span> Normal Sensor
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="w-2 h-2 rounded-full bg-orange-500"></span> Low Pressure
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> Leak Event
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="w-4 h-1 bg-blue-500 opacity-20 border border-blue-500"></span> Zone Boundary
                    </div>
                </div>
            </div>

            <MapContainer center={defaultCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                {visibleZones.map((zone) => {
                    const coords = JSON.parse(zone.coordinates); // Polygon
                    const isAlert = zone.alerts.some((a: any) => a.status === 'OPEN');

                    return (
                        <div key={zone.id}>
                            <Polygon
                                positions={coords}
                                pathOptions={{
                                    color: isAlert ? 'red' : 'blue',
                                    fillColor: isAlert ? '#ff0000' : '#0000ff',
                                    fillOpacity: isAlert ? 0.3 : 0.1
                                }}
                            >
                                <Popup>
                                    <div className="text-sm">
                                        <div className="font-bold text-lg mb-1">{zone.name}</div>
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                            <span className="text-muted-foreground">Status:</span>
                                            <span className={`font-bold ${isAlert ? 'text-red-600' : 'text-green-600'}`}>
                                                {isAlert ? 'CRITICAL' : 'NORMAL'}
                                            </span>

                                            <span className="text-muted-foreground">Expected:</span>
                                            <span>{zone.expectedPressure} bar</span>
                                        </div>
                                        {isAlert && (
                                            <div className="mt-2 text-red-600 text-xs font-semibold bg-red-50 p-1 rounded">
                                                ⚠ Active Alert in Zone
                                            </div>
                                        )}
                                    </div>
                                </Popup>
                            </Polygon>

                            {/* Pipelines */}
                            {zone.pipelines.map((pipe: any) => {
                                const pipeCoords = JSON.parse(pipe.coordinates);
                                return (
                                    <div key={pipe.id}>
                                        <Polyline positions={pipeCoords} pathOptions={{ color: 'gray', weight: 3, opacity: 0.5 }} />

                                        {/* Sensors */}
                                        {pipe.sensors.map((sensor: any) => {
                                            const latest = sensor.readings[0]?.value || 0;
                                            // Heuristic: Place sensor at middle of pipeline or start
                                            const sensorPos = pipeCoords[0];

                                            // Determine sensor color based on status/value
                                            let sensorColor = 'green';
                                            if (sensor.type === 'PRESSURE') {
                                                if (latest < 1.0) sensorColor = 'red';
                                                else if (latest < 2.0) sensorColor = 'orange';
                                            }

                                            return (
                                                <CircleMarker
                                                    key={sensor.id}
                                                    center={sensorPos as L.LatLngExpression}
                                                    radius={sensorColor === 'red' ? 8 : 5}
                                                    pathOptions={{
                                                        color: sensorColor,
                                                        fillColor: sensorColor,
                                                        fillOpacity: 0.9,
                                                        weight: 1
                                                    }}
                                                >
                                                    <Popup>
                                                        <div className="text-xs">
                                                            <div className="font-semibold mb-1">{sensor.type} SENSOR</div>
                                                            <div className="text-lg font-bold">{latest.toFixed(2)} <span className="text-xs font-normal text-muted-foreground">{sensor.type === 'PRESSURE' ? 'Bar' : 'LPM'}</span></div>
                                                            <div className="text-muted-foreground text-[10px] uppercase mt-1">ID: {sensor.id.slice(0, 8)}</div>
                                                        </div>
                                                    </Popup>
                                                </CircleMarker>
                                            )
                                        })}
                                    </div>
                                )
                            })}
                        </div>
                    );
                })}
            </MapContainer>
        </div>
    );
}
