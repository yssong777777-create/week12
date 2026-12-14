const API_ENDPOINT =
  'http://211.237.50.150:7080/openapi/sample/xml/Grid_20151029000000000273_1/1/5'

export const handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ message: 'GET 요청만 지원합니다.' }),
    }
  }

  const apiKey = event.queryStringParameters?.KEY
  if (!apiKey) {
    return {
      statusCode: 400,
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ message: 'API 인증키가 필요합니다.' }),
    }
  }

  try {
    const url = new URL(API_ENDPOINT)
    url.searchParams.set('KEY', apiKey)

    const response = await fetch(url)
    const body = await response.text()

    return {
      statusCode: response.status,
      headers: {
        'content-type':
          response.headers.get('content-type') ?? 'application/xml; charset=utf-8',
      },
      body,
    }
  } catch (error) {
    console.error('MAFRA API proxy request failed', error)
    return {
      statusCode: 502,
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ message: '공공데이터 API 서버에 연결하지 못했습니다.' }),
    }
  }
}
