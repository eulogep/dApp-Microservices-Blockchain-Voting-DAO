const express = require('express');
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3004;

app.use(express.json());

/**
 * Audit Service — Analyse de sécurité des Smart Contracts
 * 
 * Ce service utilise l'API Hugging Face (modèle open-source) pour
 * analyser le code Solidity et détecter les vulnérabilités courantes :
 * - Reentrancy attacks
 * - Integer overflow/underflow
 * - Access control issues
 * - Gas optimization
 * 
 * C'est un pont entre notre dApp et l'écosystème IA open-source.
 * Pourquoi HF ? Parce que les modèles sont gratuits et open-source !
 */

// URL de l'API Hugging Face Inference (modèle gratuit)
const HF_API_URL = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3";

// Prompt système pour l'audit de smart contracts
const AUDIT_SYSTEM_PROMPT = `Tu es un auditeur de sécurité Solidity expert. Analyse le code suivant et retourne un rapport structuré avec :
1. **Vulnérabilités critiques** (reentrancy, overflow, access control)
2. **Warnings** (gas optimization, bonnes pratiques)
3. **Score de sécurité** sur 10
4. **Recommandations** concrètes

Sois concis et technique. Réponds en français.`;

// Cache des derniers résultats d'audit (en mémoire)
let lastAuditReport = null;

/**
 * Analyse un contrat Solidity via l'API HF
 */
async function analyzeContract(solidityCode, contractName) {
    try {
        const prompt = `<s>[INST] ${AUDIT_SYSTEM_PROMPT}\n\nContrat : ${contractName}\n\`\`\`solidity\n${solidityCode}\n\`\`\`\n[/INST]`;

        const response = await fetch(HF_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                inputs: prompt,
                parameters: {
                    max_new_tokens: 1024,
                    temperature: 0.3,
                    return_full_text: false,
                },
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`HF API error: ${response.status} — ${errorText}`);

            // Fallback : analyse statique basique si l'API HF est indisponible
            return fallbackAnalysis(solidityCode, contractName);
        }

        const result = await response.json();
        return {
            contractName,
            source: "huggingface-inference",
            model: "Mistral-7B-Instruct-v0.3",
            analysis: result[0]?.generated_text || "Analyse non disponible",
            timestamp: new Date().toISOString(),
        };
    } catch (error) {
        console.error(`Erreur analyse HF : ${error.message}`);
        return fallbackAnalysis(solidityCode, contractName);
    }
}

/**
 * Analyse statique de base si l'API HF est down
 * C'est un filet de sécurité — on vérifie les patterns dangereux connus
 */
function fallbackAnalysis(code, contractName) {
    const vulnerabilities = [];
    const warnings = [];
    let score = 8;

    // Check : Reentrancy (appel externe avant modification d'état)
    if (code.includes('.call{') || code.includes('.send(') || code.includes('.transfer(')) {
        if (code.indexOf('.call{') < code.indexOf('= ') || code.indexOf('.call{') < code.indexOf('-=')) {
            vulnerabilities.push({
                type: "REENTRANCY",
                severity: "CRITICAL",
                message: "Appel externe détecté avant la modification d'état. Risque de reentrancy.",
                recommendation: "Appliquer le pattern Checks-Effects-Interactions"
            });
            score -= 3;
        }
    }

    // Check : Pas de modificateur onlyOwner
    if (!code.includes('onlyOwner') && !code.includes('Ownable')) {
        warnings.push({
            type: "ACCESS_CONTROL",
            severity: "MEDIUM",
            message: "Aucun contrôle d'accès (onlyOwner) détecté.",
            recommendation: "Hériter d'OpenZeppelin Ownable pour les fonctions admin"
        });
        score -= 1;
    }

    // Check : Pas de require/revert dans les fonctions critiques
    const functions = code.match(/function\s+\w+/g) || [];
    const requires = (code.match(/require\(/g) || []).length;
    if (functions.length > 2 && requires < 2) {
        warnings.push({
            type: "INPUT_VALIDATION",
            severity: "MEDIUM",
            message: `Seulement ${requires} require() pour ${functions.length} fonctions.`,
            recommendation: "Valider les inputs avec require() dans chaque fonction publique"
        });
        score -= 1;
    }

    // Check : Visibility non spécifiée
    if (code.includes('function ') && !code.includes('external') && !code.includes('internal')) {
        warnings.push({
            type: "VISIBILITY",
            severity: "LOW",
            message: "Fonctions sans visibilité explicite (external/internal).",
            recommendation: "Spécifier la visibilité de chaque fonction"
        });
    }

    // Check : Events non émis
    if (!code.includes('emit ')) {
        warnings.push({
            type: "EVENTS",
            severity: "LOW",
            message: "Aucun événement émis. Difficile de tracer les actions off-chain.",
            recommendation: "Émettre des events pour chaque action importante"
        });
        score -= 1;
    }

    // Check : pragma version
    if (code.includes('^0.8')) {
        // OK, overflow protégé nativement depuis 0.8
    } else if (code.includes('^0.7') || code.includes('^0.6')) {
        vulnerabilities.push({
            type: "OVERFLOW",
            severity: "HIGH",
            message: "Solidity < 0.8 détecté. Pas de protection native contre l'overflow.",
            recommendation: "Utiliser SafeMath ou migrer vers Solidity >= 0.8"
        });
        score -= 2;
    }

    return {
        contractName,
        source: "static-analysis-fallback",
        model: "Built-in Pattern Matcher",
        score: Math.max(0, score),
        vulnerabilities,
        warnings,
        summary: `${vulnerabilities.length} vulnérabilité(s) critique(s), ${warnings.length} warning(s) détecté(s).`,
        timestamp: new Date().toISOString(),
    };
}

// ============================================
// ROUTES
// ============================================

/**
 * POST /scan — Scanner un contrat envoyé dans le body
 */
app.post('/scan', async (req, res) => {
    const { code, contractName } = req.body;
    if (!code) return res.status(400).json({ error: "Il faut du code Solidity !" });

    console.log(`🔍 Audit demandé pour : ${contractName || "contrat inconnu"}`);
    const report = await analyzeContract(code, contractName || "Unknown");
    res.json(report);
});

/**
 * GET /scan-all — Scanner tous les contrats du projet (lecture locale)
 */
app.get('/scan-all', async (req, res) => {
    const contractsDir = path.join(__dirname, '../../smart-contracts/contracts');

    try {
        const files = fs.readdirSync(contractsDir).filter(f => f.endsWith('.sol'));
        console.log(`🔍 Scan complet : ${files.length} contrats trouvés`);

        const reports = [];
        for (const file of files) {
            const code = fs.readFileSync(path.join(contractsDir, file), 'utf-8');
            const report = await analyzeContract(code, file.replace('.sol', ''));
            reports.push(report);
        }

        lastAuditReport = {
            totalContracts: files.length,
            reports,
            scannedAt: new Date().toISOString(),
        };

        res.json(lastAuditReport);
    } catch (error) {
        console.error(`Erreur scan : ${error.message}`);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /last-report — Récupérer le dernier rapport (cache)
 */
app.get('/last-report', (req, res) => {
    if (!lastAuditReport) {
        return res.status(404).json({ message: "Aucun audit n'a encore été lancé." });
    }
    res.json(lastAuditReport);
});

/**
 * GET /health — Healthcheck
 */
app.get('/health', (req, res) => {
    res.json({ status: "ok", service: "audit-service", hf_model: "Mistral-7B-Instruct-v0.3" });
});

app.listen(PORT, () => {
    console.log(`🔒 Audit Service actif sur le port ${PORT}`);
    console.log(`   → POST /scan        : Auditer un contrat`);
    console.log(`   → GET  /scan-all    : Auditer tous les .sol du projet`);
    console.log(`   → GET  /last-report : Dernier rapport en cache`);
});
