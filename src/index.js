import { RtcTokenBuilder, RtmTokenBuilder, RtcRole } from 'agora-token';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders, status: 204 });
    }

    // Ping endpoint
    if (url.pathname === '/ping' && request.method === 'GET') {
      return new Response(
        JSON.stringify({
          status: 'ok',
          message: 'Agora Token Service running on Cloudflare Workers',
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // Token generation endpoint
    if (url.pathname === '/token' && request.method === 'POST') {
      try {
        const appId = env.AGORA_APP_ID;
        const appCertificate = env.AGORA_APP_CERTIFICATE;

        if (!appId || !appCertificate) {
          return new Response(
            JSON.stringify({
              error: 'AGORA_APP_ID or AGORA_APP_CERTIFICATE not configured',
            }),
            {
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 500,
            }
          );
        }

        const body = await request.json();
        const {
          channelName,
          uid = 0,
          expiry = 86400,
          role = 'publisher',
        } = body;

        if (!channelName) {
          return new Response(
            JSON.stringify({ error: 'channelName is required' }),
            {
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400,
            }
          );
        }

        // Generate RTC token
        const rtcRole =
          role === 'subscriber' ? RtcRole.SUBSCRIBER : RtcRole.PUBLISHER;
        const expirationTimestamp = Math.floor(Date.now() / 1000) + expiry;

        const token = RtcTokenBuilder.buildTokenWithUid(
          appId,
          appCertificate,
          channelName,
          uid,
          rtcRole,
          expirationTimestamp
        );

        return new Response(JSON.stringify({ token }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: `Failed to generate token: ${error.message}`,
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500,
          }
        );
      }
    }

    return new Response(
      JSON.stringify({ error: 'Not Found' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404,
      }
    );
  },
};
