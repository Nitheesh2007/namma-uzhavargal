const CACHE = {
  sachet: { ts: 0, data: null },
  weather: new Map(),
  market: new Map(),
};

const WEATHER_TTL_MS = 30 * 60 * 1000;
const MARKET_TTL_MS = 30 * 60 * 1000;
const SACHET_TTL_MS = 10 * 60 * 1000;

// Official IMD station IDs documented by IMD (city.imd.gov.in / api.imd.gov.in)
const IMD_TN_STATIONS = {
  Erode: '43326',
  Coimbatore: '43321',
  Chennai: '43279',
  Madurai: '43360',
  Salem: '43325',
  Tiruchirappalli: '43344',
  Thanjavur: '43347',
  Tirunelveli: '43371',
  Vellore: '43303',
  Dharmapuri: '43305',
  Kanniyakumari: '43377',
  Thoothukudi: '43379',
  Nagapattinam: '43348',
  Cuddalore: '43329',
  Nilgiris: '43318',
};

async function fetchSachetAlerts(district) {
  const now = Date.now();
  if (CACHE.sachet.data && now - CACHE.sachet.ts < SACHET_TTL_MS) {
    return filterSachetAlerts(CACHE.sachet.data, district);
  }
  try {
    const r = await fetch(
      'https://sachet.ndma.gov.in/cap_public_website/FetchAllAlertDetails',
      { headers: { 'User-Agent': 'NammaUzhavargal/1.0' } }
    );
    if (!r.ok) return { ok: false, checkedAt: new Date().toISOString(), alerts: [] };
    const list = await r.json();
    if (!Array.isArray(list)) return { ok: false, checkedAt: new Date().toISOString(), alerts: [] };
    const checkedAt = new Date().toISOString();
    CACHE.sachet = { ts: now, data: { checkedAt, list } };
    return filterSachetAlerts(CACHE.sachet.data, district);
  } catch {
    return { ok: false, checkedAt: new Date().toISOString(), alerts: [] };
  }
}

function filterSachetAlerts(bundle, district) {
  const dLower = String(district || '').trim().toLowerCase();
  const tnAlerts = bundle.list.filter((item) => {
    const blob = `${item.area_description || ''} ${item.warning_message || ''}`.toLowerCase();
    return (
      blob.includes('tamil nadu') ||
      blob.includes('tamilnadu') ||
      blob.includes('puducherry') ||
      (dLower && blob.includes(dLower))
    );
  });
  return {
    ok: true,
    checkedAt: bundle.checkedAt,
    totalNationwide: bundle.list.length,
    alerts: tnAlerts.slice(0, 10),
  };
}

function parseDdMmYyyyToIso(raw) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(raw || '').trim());
  if (!m) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

async function fetchImdWeather(district, env) {
  const now = Date.now();
  const cacheKey = district || 'Erode';
  const cached = CACHE.weather.get(cacheKey);
  if (cached && now - cached.ts < WEATHER_TTL_MS) {
    return { ...cached.payload, cached: true };
  }

  const checkedAt = new Date().toISOString();
  const apiKey = (env.IMD_API_KEY || '').trim();
  const bearer = (env.IMD_OAUTH_TOKEN || '').trim();
  const sachet = await fetchSachetAlerts(district);

  if (!apiKey) {
    return {
      ok: false,
      weatherAvailable: false,
      dataStatus: 'unavailable',
      district: cacheKey,
      message: 'Weather information currently unavailable.',
      apiRequirement:
        'Official IMD API access requires an authorized X-API-KEY / OAuth Bearer token and static IP whitelisting (https://api.imd.gov.in/public/api_reference.html).',
      sourceName: 'India Meteorological Department (IMD)',
      sourceUrl: 'https://mausam.imd.gov.in/',
      apiDocsUrl: 'https://api.imd.gov.in/public/api_reference.html',
      lastCheckedAt: checkedAt,
      sachet,
    };
  }

  const stationId = IMD_TN_STATIONS[cacheKey] || IMD_TN_STATIONS.Erode;
  const headers = {
    'X-API-KEY': apiKey,
    Accept: 'application/json',
    'User-Agent': 'NammaUzhavargal/1.0',
  };
  if (bearer) headers.Authorization = `Bearer ${bearer}`;

  try {
    const [wxRes, forecastRes] = await Promise.all([
      fetch(`https://api.imd.gov.in/api/v1/current_wx?id=${encodeURIComponent(stationId)}`, {
        headers,
      }),
      fetch(`https://api.imd.gov.in/api/v1/cityforecast?id=${encodeURIComponent(stationId)}`, {
        headers,
      }),
    ]);

    if (!wxRes.ok && !forecastRes.ok) {
      const payload = {
        ok: false,
        weatherAvailable: false,
        dataStatus: 'unavailable',
        district: cacheKey,
        upstreamStatus: wxRes.status || forecastRes.status,
        message: 'Weather information currently unavailable.',
        apiRequirement: `IMD API returned HTTP ${wxRes.status || forecastRes.status} (verify API key and static IP whitelisting).`,
        sourceName: 'India Meteorological Department (IMD)',
        sourceUrl: 'https://mausam.imd.gov.in/',
        apiDocsUrl: 'https://api.imd.gov.in/public/api_reference.html',
        lastCheckedAt: checkedAt,
        sachet,
      };
      return payload;
    }

    const wxJson = wxRes.ok ? await wxRes.json().catch(() => null) : null;
    const fcJson = forecastRes.ok ? await forecastRes.json().catch(() => null) : null;
    const current = Array.isArray(wxJson) ? wxJson[0] : wxJson;
    const fcRow = Array.isArray(fcJson) ? fcJson[0] : fcJson;

    const tempVal = Number(current?.Temp ?? current?.Temperature ?? fcRow?.Max_Temp ?? NaN);
    if (!Number.isFinite(tempVal) && !fcRow) {
      return {
        ok: false,
        weatherAvailable: false,
        dataStatus: 'unavailable',
        district: cacheKey,
        message: 'Weather information currently unavailable.',
        sourceName: 'India Meteorological Department (IMD)',
        sourceUrl: 'https://mausam.imd.gov.in/',
        lastCheckedAt: checkedAt,
        sachet,
      };
    }

    const payload = {
      ok: true,
      weatherAvailable: true,
      dataStatus: 'current',
      district: cacheKey,
      stationId,
      observation: {
        district: cacheKey,
        location: current?.Station || fcRow?.Station_Name || `${cacheKey} (IMD Station ${stationId})`,
        temperature: Number.isFinite(tempVal) ? tempVal : null,
        humidity: Number.isFinite(Number(current?.RH ?? current?.Humidity))
          ? Number(current?.RH ?? current?.Humidity)
          : null,
        rainfall: Number.isFinite(Number(current?.Rainfall ?? current?.Rain))
          ? Number(current?.Rainfall ?? current?.Rain)
          : null,
        wind_speed: Number.isFinite(Number(current?.Wind_Speed ?? current?.WindSpeed))
          ? Number(current?.Wind_Speed ?? current?.WindSpeed)
          : null,
        weather_condition:
          current?.Weather_Code || fcRow?.Todays_Forecast_Max_Temp_Description || 'Observed',
        observed_at: current?.Date_Time || checkedAt,
      },
      forecast: fcRow || null,
      sourceName: 'India Meteorological Department (IMD)',
      sourceUrl: 'https://mausam.imd.gov.in/',
      lastCheckedAt: checkedAt,
      sachet,
    };

    CACHE.weather.set(cacheKey, { ts: now, payload });
    return payload;
  } catch (err) {
    return {
      ok: false,
      weatherAvailable: false,
      dataStatus: 'unavailable',
      district: cacheKey,
      message: 'Weather information currently unavailable.',
      apiRequirement: err?.message || 'IMD API request failed.',
      sourceName: 'India Meteorological Department (IMD)',
      sourceUrl: 'https://mausam.imd.gov.in/',
      lastCheckedAt: checkedAt,
      sachet,
    };
  }
}

async function fetchAgmarknetPrices({ district, crop }, env) {
  const now = Date.now();
  const cacheKey = `${district || 'all'}::${crop || 'all'}`;
  const cached = CACHE.market.get(cacheKey);
  if (cached && now - cached.ts < MARKET_TTL_MS) {
    return { ...cached.payload, cached: true };
  }

  const checkedAt = new Date().toISOString();
  const apiKey = (env.DATA_GOV_API_KEY || '').trim();
  if (!apiKey) {
    return {
      ok: false,
      marketAvailable: false,
      dataStatus: 'unavailable',
      message:
        'Live AGMARKNET mandi feed requires a free DATA_GOV_API_KEY configured on the server.',
      apiRequirement:
        'Register at https://data.gov.in/ and add DATA_GOV_API_KEY to Vercel / local server environment variables (resource 9ef84268-d588-465a-a308-a864a43d0070).',
      sourceName: 'AGMARKNET / Open Government Data Platform India',
      sourceUrl: 'https://agmarknet.gov.in/',
      lastCheckedAt: checkedAt,
      records: [],
    };
  }

  try {
    const params = new URLSearchParams({
      'api-key': apiKey,
      format: 'json',
      limit: '100',
      'filters[state.keyword]': 'Tamil Nadu',
    });
    if (district && district !== 'all') {
      params.set('filters[district]', district);
    }
    if (crop && crop !== 'all') {
      params.set('filters[commodity]', crop);
    }

    const r = await fetch(
      `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?${params.toString()}`,
      { headers: { Accept: 'application/json' } }
    );

    if (!r.ok) {
      return {
        ok: false,
        marketAvailable: false,
        dataStatus: 'unavailable',
        message: `AGMARKNET / data.gov.in returned HTTP ${r.status}.`,
        sourceName: 'AGMARKNET / Open Government Data Platform India',
        sourceUrl: 'https://agmarknet.gov.in/',
        lastCheckedAt: checkedAt,
        records: [],
      };
    }

    const json = await r.json();
    const rawRecords = Array.isArray(json?.records) ? json.records : [];
    const normalized = rawRecords
      .map((item) => {
        const arrivalIso = parseDdMmYyyyToIso(item.arrival_date);
        if (!arrivalIso || !item.commodity || !item.market || !item.district) return null;
        return {
          crop_name: String(item.commodity).trim(),
          variety: String(item.variety || '').trim() || null,
          market_name: String(item.market).trim(),
          district: String(item.district).trim(),
          minimum_price: Number(item.min_price) || null,
          maximum_price: Number(item.max_price) || null,
          modal_price: Number(item.modal_price) || null,
          price_unit: 'Quintal',
          arrival_date: arrivalIso,
          fetched_at: checkedAt,
          source_url: 'https://agmarknet.gov.in/',
        };
      })
      .filter(Boolean);

    const payload = {
      ok: true,
      marketAvailable: normalized.length > 0,
      dataStatus: normalized.length > 0 ? 'current' : 'unavailable',
      sourceName: 'AGMARKNET / Open Government Data Platform India',
      sourceUrl: 'https://agmarknet.gov.in/',
      lastCheckedAt: checkedAt,
      records: normalized,
    };

    CACHE.market.set(cacheKey, { ts: now, payload });
    return payload;
  } catch (err) {
    return {
      ok: false,
      marketAvailable: false,
      dataStatus: 'unavailable',
      message: err?.message || 'Unable to reach AGMARKNET API.',
      sourceName: 'AGMARKNET / Open Government Data Platform India',
      sourceUrl: 'https://agmarknet.gov.in/',
      lastCheckedAt: checkedAt,
      records: [],
    };
  }
}

async function persistAdminSync({ req, type, payload, env }) {
  const authHeader = req.headers?.authorization || '';
  const sbUrl = (env.VITE_SUPABASE_URL || env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const sbKey = (env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!authHeader.startsWith('Bearer ') || !sbUrl || !sbKey) {
    return { persisted: false, reason: 'Admin authorization header missing' };
  }

  const headers = {
    apikey: sbKey,
    Authorization: authHeader,
    'Content-Type': 'application/json',
    Prefer: 'return=minimal',
  };

  try {
    const srcRes = await fetch(
      `${sbUrl}/rest/v1/information_sources?select=id,source_name,source_type`,
      { headers }
    );
    const sources = srcRes.ok ? await srcRes.json() : [];
    const imdSource = sources.find((s) => s.source_type === 'weather');
    const marketSource = sources.find((s) => s.source_type === 'market');
    const targetSource = type === 'weather' ? imdSource : marketSource;

    const recordCount =
      type === 'weather'
        ? payload.weatherAvailable
          ? 1
          : 0
        : Array.isArray(payload.records)
          ? payload.records.length
          : 0;

    await fetch(`${sbUrl}/rest/v1/information_sync_logs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        module_name: type,
        source_id: targetSource?.id || null,
        sync_status: payload.ok ? 'success' : 'failed',
        records_received: recordCount,
        error_message: payload.ok ? null : payload.apiRequirement || payload.message || 'Unavailable',
        completed_at: new Date().toISOString(),
      }),
    });

    if (targetSource?.id) {
      await fetch(`${sbUrl}/rest/v1/information_sources?id=eq.${targetSource.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ last_checked_at: new Date().toISOString() }),
      });
    }

    if (type === 'weather' && payload.weatherAvailable && payload.observation) {
      await fetch(`${sbUrl}/rest/v1/weather_observations`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_id: imdSource?.id || null,
          district: payload.observation.district,
          location: payload.observation.location,
          temperature: payload.observation.temperature,
          humidity: payload.observation.humidity,
          rainfall: payload.observation.rainfall,
          wind_speed: payload.observation.wind_speed,
          weather_condition: payload.observation.weather_condition,
          data_status: 'current',
          observed_at: payload.observation.observed_at,
          fetched_at: payload.lastCheckedAt,
          is_published: false,
        }),
      });
    }

    if (type === 'market' && payload.marketAvailable && payload.records.length > 0) {
      const batch = payload.records.slice(0, 50).map((r) => ({
        source_id: marketSource?.id || null,
        crop_name: r.variety ? `${r.crop_name} (${r.variety})` : r.crop_name,
        market_name: r.market_name,
        district: r.district,
        minimum_price: r.minimum_price,
        maximum_price: r.maximum_price,
        modal_price: r.modal_price,
        price_unit: r.price_unit,
        arrival_date: r.arrival_date,
        fetched_at: r.fetched_at,
        source_url: r.source_url,
        is_published: false,
      }));
      await fetch(`${sbUrl}/rest/v1/agriculture_market_prices`, {
        method: 'POST',
        headers,
        body: JSON.stringify(batch),
      });
    }

    return { persisted: true };
  } catch (err) {
    return { persisted: false, reason: err?.message || 'Persist failed' };
  }
}

export async function handleOfficialSync(req, res, envOverride = null) {
  const env = envOverride || process.env;
  const urlObj = new URL(req.url || '/api/official-sync', 'http://localhost');
  const type = urlObj.searchParams.get('type') || 'weather';
  const district = urlObj.searchParams.get('district') || 'Erode';
  const crop = urlObj.searchParams.get('crop') || 'all';
  const persist = urlObj.searchParams.get('persist') === '1';

  let result;
  if (type === 'market') {
    result = await fetchAgmarknetPrices({ district, crop }, env);
  } else {
    result = await fetchImdWeather(district, env);
  }

  if (persist) {
    result.syncAudit = await persistAdminSync({ req, type, payload: result, env });
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(result));
}

export default async function handler(req, res) {
  return handleOfficialSync(req, res, process.env);
}
