import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

/**
 * MapLibre GL JS canvas (BSD-3, open source) with free OpenFreeMap vector styles
 * (no API key; attribution is added automatically from the style).
 *
 * Props
 *  - locations:  [{ id, name, type, coordinates: [lat, lng] }]
 *  - styleKey:   'map' | 'terrain' | 'satellite'
 *  - flyCoords:  [lat, lng] | null   (fly to a location when it changes)
 *  - activeId:   id of the selected location (highlighted)
 *  - onSelect:   (loc) => void       (a single point or a cluster was clicked)
 *  - onStyleFallback: () => void     (called when the requested style cannot load)
 */

const CENTER = [79.15, 30.25]; // [lng, lat] centre of Uttarakhand
const ZOOM = 8;

// OpenFreeMap public styles (free, no key). Satellite uses Esri World Imagery as a raster style.
const STYLE_URLS = {
  map: 'https://tiles.openfreemap.org/styles/liberty',
  terrain: 'https://tiles.openfreemap.org/styles/bright',
};

const SATELLITE_STYLE = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    satellite: {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 18,
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
    },
  },
  layers: [{ id: 'satellite', type: 'raster', source: 'satellite' }],
};

// Used when the vector style cannot be loaded (network or provider outage).
const FALLBACK_STYLE = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    topo: {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), and the GIS User Community',
    },
  },
  layers: [{ id: 'topo', type: 'raster', source: 'topo' }],
};

const TYPE_COLORS = {
  destination: '#1a4331',
  spiritual: '#c08457',
  activity: '#2563eb',
  stay: '#7c3aed',
  rental: '#0f766e',
};

const SOURCE_ID = 'places';
const LAYER = {
  clusters: 'places-clusters',
  clusterCount: 'places-cluster-count',
  points: 'places-points',
  labels: 'places-labels',
};

const styleFor = (key) => {
  if (key === 'satellite') return SATELLITE_STYLE;
  return STYLE_URLS[key] || STYLE_URLS.map;
};

const toFeatureCollection = (locations) => ({
  type: 'FeatureCollection',
  features: locations.map((loc) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [loc.coordinates[1], loc.coordinates[0]] }, // [lat,lng] → [lng,lat]
    properties: { id: String(loc.id), name: loc.name || '', type: loc.type || 'destination' },
  })),
});

export default function MapLibreCanvas({
  locations,
  styleKey = 'map',
  flyCoords = null,
  activeId = null,
  onSelect,
  onStyleFallback,
  userLocation = null,
  resetView = 0,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const dataRef = useRef(toFeatureCollection([]));
  const locByIdRef = useRef(new Map());
  const fittedRef = useRef(false);
  const activeIdRef = useRef(activeId);
  const onSelectRef = useRef(onSelect);
  const onFallbackRef = useRef(onStyleFallback);
  const fallbackUsedRef = useRef(false);
  const userMarkerRef = useRef(null);
  const prevStyleRef = useRef(styleKey);

  onSelectRef.current = onSelect;
  onFallbackRef.current = onStyleFallback;
  activeIdRef.current = activeId;

  // Adds the GeoJSON source and layers. Called on first load and after every style change.
  const addSourceAndLayers = (map) => {
    if (!map.getSource(SOURCE_ID)) {
      map.addSource(SOURCE_ID, {
        type: 'geojson',
        data: dataRef.current,
        cluster: true,
        clusterMaxZoom: 12,
        clusterRadius: 50,
      });
    }

    if (!map.getLayer(LAYER.clusters)) {
      map.addLayer({
        id: LAYER.clusters,
        type: 'circle',
        source: SOURCE_ID,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': TYPE_COLORS.destination,
          'circle-radius': ['step', ['get', 'point_count'], 16, 20, 20, 50, 25],
          'circle-stroke-width': 2.5,
          'circle-stroke-color': '#ffffff',
        },
      });
    }

    if (!map.getLayer(LAYER.clusterCount)) {
      map.addLayer({
        id: LAYER.clusterCount,
        type: 'symbol',
        source: SOURCE_ID,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 13,
          'text-allow-overlap': true,
        },
        paint: { 'text-color': '#ffffff' },
      });
    }

    if (!map.getLayer(LAYER.points)) {
      map.addLayer({
        id: LAYER.points,
        type: 'circle',
        source: SOURCE_ID,
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': [
            'match', ['get', 'type'],
            'destination', TYPE_COLORS.destination,
            'spiritual', TYPE_COLORS.spiritual,
            'activity', TYPE_COLORS.activity,
            'stay', TYPE_COLORS.stay,
            'rental', TYPE_COLORS.rental,
            TYPE_COLORS.destination,
          ],
          'circle-radius': ['case', ['==', ['get', 'id'], activeIdRef.current ?? ''], 9, 6],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
        },
      });
    }

    if (!map.getLayer(LAYER.labels)) {
      map.addLayer({
        id: LAYER.labels,
        type: 'symbol',
        source: SOURCE_ID,
        minzoom: 10,
        filter: ['!', ['has', 'point_count']],
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 11,
          'text-offset': [0, 1],
          'text-anchor': 'top',
          'text-optional': true,
        },
        paint: {
          'text-color': '#1f2937',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.2,
        },
      });
    }
  };

  // Create the map once.
  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleFor(styleKey),
      center: CENTER,
      zoom: ZOOM,
      minZoom: 6,
      maxZoom: 18,
      attributionControl: { compact: true },
    });
    mapRef.current = map;

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

    map.on('style.load', () => addSourceAndLayers(map));

    map.on('load', () => {
      addSourceAndLayers(map);
      if (!fittedRef.current) fitToLocations(map);
    });

    // Vector style or tile failure: switch to the raster fallback once, and tell the page.
    map.on('error', (e) => {
      const status = e?.error?.status;
      const message = String(e?.error?.message || '');
      const isStyleOrTile = !e?.sourceId && (status === undefined || status >= 400) && /style|tiles\.openfreemap\.org\/styles/i.test(message);
      if (isStyleOrTile && !fallbackUsedRef.current && prevStyleRef.current !== 'satellite') {
        fallbackUsedRef.current = true;
        map.setStyle(FALLBACK_STYLE, { diff: false });
        onFallbackRef.current?.();
      }
    });

    const onClickCluster = (e) => {
      const feature = e.features?.[0];
      if (!feature) return;
      const src = map.getSource(SOURCE_ID);
      src.getClusterExpansionZoom(feature.properties.cluster_id).then((zoom) => {
        map.easeTo({ center: feature.geometry.coordinates, zoom: Math.min(zoom, 14) });
      }).catch(() => {});
    };

    const onClickPoint = (e) => {
      const feature = e.features?.[0];
      if (!feature) return;
      const loc = locByIdRef.current.get(feature.properties.id);
      if (loc) onSelectRef.current?.(loc);
    };

    const pointer = () => { map.getCanvas().style.cursor = 'pointer'; };
    const plain = () => { map.getCanvas().style.cursor = ''; };

    map.on('click', LAYER.clusters, onClickCluster);
    map.on('click', LAYER.points, onClickPoint);
    map.on('click', LAYER.labels, onClickPoint);
    [LAYER.clusters, LAYER.points, LAYER.labels].forEach((id) => {
      map.on('mouseenter', id, pointer);
      map.on('mouseleave', id, plain);
    });

    return () => {
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // The map is created once; style, data and selection are synced by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function fitToLocations(map) {
    const coords = dataRef.current.features.map((f) => f.geometry.coordinates);
    if (coords.length === 0) return;
    const bounds = coords.reduce(
      (b, c) => b.extend(c),
      new maplibregl.LngLatBounds(coords[0], coords[0])
    );
    map.fitBounds(bounds, { padding: 50, maxZoom: 10, duration: 0 });
    fittedRef.current = true;
  }

  // Locations → source data.
  useEffect(() => {
    locByIdRef.current = new Map(locations.map((l) => [String(l.id), l]));
    dataRef.current = toFeatureCollection(locations);
    const map = mapRef.current;
    if (!map) return;
    const src = map.getSource(SOURCE_ID);
    if (src) src.setData(dataRef.current);
    if (map.loaded() && !fittedRef.current) fitToLocations(map);
  }, [locations]);

  // Highlight the selected point.
  useEffect(() => {
    const map = mapRef.current;
    if (map && map.getLayer(LAYER.points)) {
      map.setPaintProperty(LAYER.points, 'circle-radius', ['case', ['==', ['get', 'id'], activeId ?? ''], 9, 6]);
    }
  }, [activeId]);

  // Style switch (satellite / map / terrain).
  useEffect(() => {
    if (prevStyleRef.current === styleKey) return;
    prevStyleRef.current = styleKey;
    fallbackUsedRef.current = false;
    const map = mapRef.current;
    if (map) map.setStyle(styleFor(styleKey), { diff: false });
  }, [styleKey]);

  // Fly to a location chosen from the list.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyCoords) return;
    map.flyTo({ center: [flyCoords[1], flyCoords[0]], zoom: 14, duration: 1100 });
  }, [flyCoords]);

  // A temporary browser-only location marker; coordinates are never sent to our APIs.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    userMarkerRef.current?.remove();
    userMarkerRef.current = null;
    if (userLocation) {
      const element = document.createElement('div');
      element.className = 'map-user-location';
      element.setAttribute('aria-label', 'Your approximate location');
      userMarkerRef.current = new maplibregl.Marker({element}).setLngLat([userLocation.lng, userLocation.lat]).addTo(map);
      map.flyTo({center: [userLocation.lng, userLocation.lat], zoom: 12, duration: 900});
    }
    return () => { userMarkerRef.current?.remove(); userMarkerRef.current = null; };
  }, [userLocation]);

  useEffect(() => {
    if (resetView && mapRef.current) mapRef.current.flyTo({center: CENTER, zoom: ZOOM, duration: 700});
  }, [resetView]);

  // MapLibre adds `position: relative` to its own container, which would cancel `absolute` on that
  // element. The outer wrapper owns the absolute sizing; the inner div is what MapLibre mounts into.
  return (
    <div className="absolute inset-0">
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
