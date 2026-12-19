/* ============================================================================
   DriftSupabase — Zero-Dependency Supabase REST + Realtime Sync Layer (P0)
   Provides < 300ms live updates for top32 & season without GitHub PAT in browser
   ============================================================================ */
(function (global) {
  'use strict';

  var DEFAULT_URL = 'https://kddzfupttzygrtkhwkww.supabase.co';
  var DEFAULT_KEY = 'sb_publishable_3WQkORWicSqgyoTowjy38w_AA7F0iVt';

  function getConfig() {
    var url = DEFAULT_URL;
    var key = DEFAULT_KEY;
    try {
      url = localStorage.getItem('AC_SUPABASE_URL') || url;
      key = localStorage.getItem('AC_SUPABASE_ANON_KEY') || key;
    } catch (e) {}
    return {
      url: String(url || '').trim().replace(/\/+$/, ''),
      key: String(key || '').trim()
    };
  }

  function setConfig(url, key) {
    try {
      localStorage.setItem('AC_SUPABASE_URL', String(url || '').trim().replace(/\/+$/, ''));
      localStorage.setItem('AC_SUPABASE_ANON_KEY', String(key || '').trim());
    } catch (e) {}
  }

  function isConfigured() {
    var c = getConfig();
    return !!(c.url && c.key);
  }

  function sanitizePayload(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    var copy = JSON.parse(JSON.stringify(obj));
    delete copy.admin_pin;
    delete copy.judge_pin;
    return copy;
  }

  function makeHeaders(key, extra) {
    var h = { 'apikey': key };
    if (key && key.indexOf('eyJ') === 0) h['Authorization'] = 'Bearer ' + key;
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  async function get(key) {
    var c = getConfig();
    if (!c.url || !c.key) return null;
    try {
      var res = await fetch(
        c.url + '/rest/v1/drift_state?key=eq.' + encodeURIComponent(key) + '&select=data,updated_at',
        {
          headers: makeHeaders(c.key, { 'Accept': 'application/json' }),
          cache: 'no-store'
        }
      );
      if (!res.ok) return null;
      var rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0 && rows[0].data) {
        return rows[0].data;
      }
    } catch (e) {}
    return null;
  }

  async function set(key, dataObj, pinHash) {
    var c = getConfig();
    if (!c.url || !c.key) return false;
    var clean = sanitizePayload(dataObj);
    var nowMs = Date.now();
    // 1. Prefer server-side PIN-verified RPC
    if (pinHash) {
      try {
        var rpcRes = await fetch(c.url + '/rest/v1/rpc/save_drift_state', {
          method: 'POST',
          headers: makeHeaders(c.key, { 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            p_key: key,
            p_data: clean,
            p_pin_hash: String(pinHash)
          })
        });
        if (rpcRes.ok) return true;
        if (rpcRes.status === 401 || rpcRes.status === 403 || rpcRes.status === 400) return false;
      } catch (e) {}
    }
    // 2. Fallback direct upsert (if RPC not yet installed)
    try {
      var res = await fetch(c.url + '/rest/v1/drift_state', {
        method: 'POST',
        headers: makeHeaders(c.key, {
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates'
        }),
        body: JSON.stringify({
          key: key,
          data: clean,
          updated_at: nowMs
        })
      });
      return res.ok;
    } catch (e) {
      return false;
    }
  }

  function subscribe(key, onData) {
    var c = getConfig();
    if (!c.url || !c.key || typeof onData !== 'function') return function () {};
    var stopped = false;
    var ws = null;
    var hb = null;
    var ref = 1;

    function connect() {
      if (stopped) return;
      try {
        var wsUrl = c.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.key) + '&vsn=1.0.0';
        ws = new WebSocket(wsUrl);
        ws.onopen = function () {
          ws.send(JSON.stringify({
            topic: 'realtime:public:drift_state',
            event: 'phx_join',
            payload: {
              config: {
                postgres_changes: [
                  { event: '*', schema: 'public', table: 'drift_state', filter: 'key=eq.' + key }
                ]
              }
            },
            ref: String(ref++)
          }));
          hb = setInterval(function () {
            if (ws && ws.readyState === 1) {
              ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(ref++) }));
            }
          }, 25000);
        };
        ws.onmessage = function (ev) {
          try {
            var msg = JSON.parse(ev.data);
            if (msg && msg.event === 'postgres_changes' && msg.payload && msg.payload.data && msg.payload.data.record) {
              var rec = msg.payload.data.record;
              if (rec.key === key && rec.data) onData(rec.data);
            }
          } catch (e) {}
        };
        ws.onclose = function () {
          if (hb) { clearInterval(hb); hb = null; }
          if (!stopped) setTimeout(connect, 3000);
        };
      } catch (e) {}
    }

    connect();
    return function () {
      stopped = true;
      if (hb) clearInterval(hb);
      if (ws) try { ws.close(); } catch (e) {}
    };
  }

  global.DriftSupabase = {
    getConfig: getConfig,
    setConfig: setConfig,
    isConfigured: isConfigured,
    sanitizePayload: sanitizePayload,
    get: get,
    set: set,
    subscribe: subscribe
  };
})(window);
