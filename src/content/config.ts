import { defineCollection, z } from 'astro:content'

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    category: z.enum(['Lanzamientos', 'Guías', 'Normativa', 'Noticias', 'Deportes', 'Seguridad Vial']),
    date: z.string(),
    actualizado: z.string().optional(),
    nota_revision: z.string().optional(),
    excerpt: z.string(),
    cover_image: z.string().optional(),
    author: z.string().default('Jhojan Jacome'),
  }),
})

const motos = defineCollection({
  type: 'data',
  schema: z.object({
    id: z.string(),
    slug: z.string(),
    marca: z.string(),
    modelo: z.string(),
    nombre_completo: z.string(),
    anio: z.number().optional(),
    tipo: z.string(),
    cilindraje: z.number(),
    potencia_hp: z.number().optional(),
    potencia_rpm: z.number().optional(),
    torque_nm: z.number().optional(),
    torque_rpm: z.number().optional(),
    alimentacion: z.string().optional(),
    encendido: z.string().optional(),
    arranque: z.string().optional(),
    transmision: z.string().optional(),
    combustible: z.string().optional(),
    capacidad_tanque_l: z.number().optional(),
    consumo_km_l: z.number().optional(),
    consumo_nota: z.string().optional(),
    peso_kg: z.number().optional(),
    altura_asiento_mm: z.number().optional(),
    distancia_suelo_mm: z.number().optional(),
    suspension_delantera: z.string().optional(),
    suspension_trasera: z.string().optional(),
    freno_delantero: z.string().optional(),
    freno_trasero: z.string().optional(),
    llanta_delantero: z.string().optional(),
    llanta_trasero: z.string().optional(),
    precio_cop: z.number().optional(),
    disponibilidad: z.enum(['No disponible', 'Preventa', 'Disponible']).optional(),
    imagen: z.string().optional(),
    imagen_credito: z.object({
      autor: z.string(),
      origen: z.string().url(),
      licencia: z.enum(['CC BY 4.0', 'CC BY-SA 4.0']),
      alcance: z.string().optional(),
    }).optional(),
    pros: z.array(z.string()),
    contras: z.array(z.string()),
    rating: z.number().min(0).max(5).optional(),
    motor: z.string().optional(),
    base_peso: z.string().optional(),
    asiento_alternativo_mm: z.number().optional(),
    abs: z.string().optional(),
    precio_nota: z.string().optional(),
    nota_version: z.string().optional(),
    fuentes: z.array(z.object({ nombre: z.string(), url: z.string().url() })).optional(),
    descripcion: z.string().optional(),
    uso_diario: z.string().optional(),
    costos: z.array(
      z.object({
        concepto: z.string(),
        intervalo: z.string(),
        costo_cop: z.number(),
      })
    ).optional(),
    costo_anual_cop: z.number().optional(),
    costos_nota: z.string().optional(),
    comparativa: z.string().optional(),
    veredicto: z.string().optional(),
    faq: z.array(
      z.object({
        pregunta: z.string(),
        respuesta: z.string(),
      })
    ).optional(),
    actualizado: z.string().optional(),
  }),
})

export const collections = { blog, motos }
