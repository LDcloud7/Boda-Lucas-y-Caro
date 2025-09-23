const { Client } = require('@notionhq/client');

module.exports = async (req, res) => {
  // Configurar CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const notion = new Client({ 
      auth: process.env.NOTION_TOKEN 
    });

    const data = req.body;
    
    if (!data.name) {
      return res.status(400).json({ error: 'Nombre requerido' });
    }

    // Preparar datos para Notion
    const companionNames = data.companions?.map(c => c.name).join(', ') || 'Ninguno';
    const companionDiets = data.companions?.map(c => `${c.name}: ${c.diets.join(', ')}`).join('; ') || 'Ninguna';

    // Guardar en Notion
    const response = await notion.pages.create({
      parent: { database_id: process.env.NOTION_DATABASE_ID },
      properties: {
        'Nombre': {
          title: [
            { text: { content: data.name } }
          ]
        },
        'Asistencia': {
          select: { name: data.willAttend ? 'Sí' : 'No' }
        },
        'Acompañantes': {
          rich_text: [
            { text: { content: companionNames } }
          ]
        },
        'Preferencias': {
          rich_text: [
            { text: { content: data.mainGuestDiets.join(', ') } }
          ]
        },
        'Mensaje': {
          rich_text: [
            { text: { content: data.message || 'Sin mensaje' } }
          ]
        },
        'Fecha': {
          date: { start: new Date().toISOString().split('T')[0] }
        }
      }
    });

    res.json({ 
      success: true, 
      message: '✅ Confirmación guardada en Notion',
      id: response.id 
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al guardar. Por favor, contacta a Lucas y Caro.' 
    });
  }
};
