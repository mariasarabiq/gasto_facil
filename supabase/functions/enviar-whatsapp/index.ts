import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// 1. Agregamos el tipo ': Request' a req
serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { numero, mensaje } = await req.json()
    const WHAPI_TOKEN = Deno.env.get('WHAPI_TOKEN')

    const whapiResponse = await fetch('https://panel.whapi.cloud/api/messages/text', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${WHAPI_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        typing_time: 0,
        to: numero,
        body: mensaje
      })
    })

    const whapiData = await whapiResponse.json()

    return new Response(JSON.stringify(whapiData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  // 2. Agregamos el tipo ': any' a error
  } catch (error: any) { 
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})