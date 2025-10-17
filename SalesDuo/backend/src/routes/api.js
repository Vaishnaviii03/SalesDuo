const express = require("express");
const fetchProductDetails = require("../services/fetchProductDetails");
require("dotenv").config();
const { GoogleGenAI, Type } = require("@google/genai"); 


module.exports = ({ OptimizationModel, AsinModel }) => {
    const router = express.Router();
     
    const geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const OPTIMIZATION_SCHEMA = {
        type: Type.OBJECT,
        properties: {
            optimized_title: {
                type: Type.STRING,
                description: "The rewritten, SEO-optimized product title.",
            },
            optimized_bullets: {
                type: Type.ARRAY,
                description: "An array of compelling, SEO-optimized bullet points.",
                items: {
                    type: Type.STRING,
                },
            },
            optimized_description: {
                type: Type.STRING,
                description: "The rewritten, SEO-optimized product description.",
            },
            suggested_keywords: {
                type: Type.ARRAY,
                description: "An array of 3-5 high-value search keywords for the listing.",
                items: {
                    type: Type.STRING,
                },
            },
        },
        required: [
            "optimized_title",
            "optimized_bullets",
            "optimized_description",
            "suggested_keywords",
        ],
    };


    /**
     * POST /api/optimiz - Optimizes an Amazon listing using Gemini.
     */
    router.post("/optimiz", async (req, res) => {
        const { asin, tld } = req.body;
        if (!asin) return res.status(400).json({ error: "ASIN is required" });

        try {
            
            const product = await fetchProductDetails({ asin, tld });

            if (!product || !product.title || !product.bullets || !product.description) {
                console.error("❌ ERROR: Fetched product data is incomplete.", product);
                return res.status(404).json({ success: false, error: "Product data is incomplete or ASIN not found." });
            }

            // --- GEMINI PROMPT SETUP ---
            const prompt = `
You are an expert Amazon listing optimizer.
Given the product details below, rewrite them to be more compelling, SEO-optimized, and concise.

Product Title:
${product.title}

Bullet Points:
${product.bullets.join("\n")}

Description:
${product.description}

Generate your response strictly based on the provided JSON schema.
            `;

            let aiResponse;
            try {
                
                aiResponse = await geminiClient.models.generateContent({
                    model: "gemini-2.5-flash", 
                    contents: [
                        { 
                            role: "user", 
                            parts: [{ text: prompt }] 
                        }
                    ],
                    config: {
                        temperature: 0.7,
                        responseMimeType: "application/json", 
                        responseSchema: OPTIMIZATION_SCHEMA,
                    },
                });
            } catch (geminiErr) {
                console.error("❌ ERROR: Gemini API call failed:", geminiErr);
                return res.status(500).json({ 
                    success: false, 
                    error: "AI optimization service failed. Check API key or service status.", 
                    details: geminiErr.message 
                });
            }

            
            const aiText = aiResponse?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            let optimized = JSON.parse(aiText);
            
            
            let [asinRecord] = await AsinModel.findOrCreate({
                where: { asin: asin.toUpperCase() },
                defaults: { asin: asin.toUpperCase() }
            });
            
            const optimizationRecord = await OptimizationModel.create({
                asin_id: asinRecord.id, 
                original_title: product.title,
                original_bullets: JSON.stringify(product.bullets),
                original_description: product.description,
                optimized_title: optimized.optimized_title,
                optimized_bullets: JSON.stringify(optimized.optimized_bullets), 
                optimized_description: optimized.optimized_description,
                suggested_keywords: JSON.stringify(optimized.suggested_keywords), 
                model_used: "Gemini-2.5-Flash (Schema Enforced)",
            });

            
            return res.status(200).json({
                success: true,
                asin,
                optimizationId: optimizationRecord.id, 
                ...optimized,
            });

        } catch (err) {
            console.error("❌ General Error in /optimiz:", err);
            res.status(500).json({ success: false, error: err.message });
        }
    });

    
    router.get("/optimizations/:asin", async (req, res) => {
        const { asin } = req.params;
        try {
            // 1. Find the ASIN record to get its primary key (asin_id)
            const asinRecord = await AsinModel.findOne({
                where: { asin: asin.toUpperCase() },
            });

            if (!asinRecord) {
                return res.status(404).json({ success: false, error: `ASIN ${asin} not found in database.` });
            }

            
            const records = await OptimizationModel.findAll({
                where: { asin_id: asinRecord.id },
                order: [['created_at', 'DESC']],
            });

            
            const historyData = records.map(record => {
                const recordData = record.get();
                return {
                    id: recordData.id,
                    created_at: recordData.created_at,
                   
                    original_title: recordData.original_title,
                    optimized_title: recordData.optimized_title,
                    model_used: recordData.model_used,
                    
                    asin: asin.toUpperCase() 
                };
            });

            res.status(200).json({ success: true, history: historyData });

        } catch (err) {
            console.error(`❌ Error fetching history for ASIN ${asin}:`, err);
            res.status(500).json({ success: false, error: "Failed to retrieve optimization history." });
        }
    });

    
    router.get("/optimizations/:asin/:id", async (req, res) => { 
        const { asin, id } = req.params;
        try {
            const record = await OptimizationModel.findByPk(id, {
                
                include: [{ 
                    model: AsinModel, 
                    as: 'asin',
                    where: { asin: asin.toUpperCase() } 
                }]
            });

            if (!record || !record.asin) {
                return res.status(404).json({ success: false, error: "Optimization record not found or ASIN mismatch." });
            }
            
            const recordData = record.get();
            const responseData = {
                ...recordData,
                original_bullets: JSON.parse(recordData.original_bullets),
                optimized_bullets: JSON.parse(recordData.optimized_bullets),
                suggested_keywords: JSON.parse(recordData.suggested_keywords),
                
                asin: recordData.asin ? recordData.asin.asin : null
            };

            res.status(200).json({ success: true, optimization: responseData });

        } catch (err) {
            console.error(`❌ Error fetching optimization ${id} for ASIN ${asin}:`, err);
            res.status(500).json({ success: false, error: "Failed to retrieve record." });
        }
    });

    return router; 
};
