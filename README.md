# 📊 API de Processamento de Jornadas de Usuários

![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0%2B-blue?logo=typescript)
![Fastify](https://img.shields.io/badge/Fastify-4.0%2B-000000?logo=fastify)
![License](https://img.shields.io/badge/License-MIT-yellow)

API desenvolvida em **Node.js + TypeScript + Fastify** para processar arquivos `.xlsx` contendo dados brutos de jornadas de usuários, agrupando eventos por `session_id` e aplicando regras de ordenação e deduplicação de touch points.

## 🚀 Tecnologias Utilizadas

| Tecnologia | Versão | Descrição |
|-----------|--------|-----------|
| **Node.js** | 18+ | Runtime JavaScript |
| **TypeScript** | 5.0+ | Type safety |
| **Fastify** | 4.0+ | Framework web de alta performance |
| **ExcelJS** | - | Leitura de arquivos Excel |
| **@fastify/multipart** | - | Suporte para upload de arquivos |

## 📁 Estrutura do Projeto

```
src/
 ├─ index.ts                 # Inicialização do servidor e rotas
 ├─ read-xlsx.ts             # Leitura e parsing do arquivo Excel
 ├─ journeys.service.ts      # Regras de negócio para construção das jornadas
 ├─ types/
 │   └─ journey.ts           # Tipagens das entidades
 └─ utils/
     ├─ date-formatter.ts    # Normalização de datas
     └─ string-formatter.ts  # Normalização de strings
```

## ⚙️ Como Rodar o Projeto

### Pré-requisitos
- Node.js 18+
- npm ou yarn

### Passo a Passo

1️⃣ **Clonar o repositório**
```bash
git clone https://github.com/4llves/test_tecnico_nemu_api.git
cd seu-repositorio
```

2️⃣ **Instalar dependências**
```bash
npm install
```

3️⃣ **Rodar em ambiente de desenvolvimento**
```bash
npm run dev
```

A API estará disponível em: **`http://localhost:3000`**

## 🧪 Endpoints

### 🟢 Healthcheck
```http
GET /health
```

**Resposta:**
```json
{
  "status": "ok"
}
```

---

### 📤 Upload do Arquivo XLSX
```http
POST /journeys/upload
```

**Requisição:**
- **Content-Type:** `multipart/form-data`
- **Campo do arquivo:** `file`

**Exemplo com HTTPie:**
```bash
http -f POST :3000/journeys/upload file@./data/base_de_dados.xlsx
```

**Resposta de Sucesso:**
```json
{
  "message": "Arquivo processado com sucesso",
  "total": 31
}
```

---

### 📥 Listar Jornadas Processadas
```http
GET /journeys
```

**Resposta:**
```json
{
  "journeys": [
    {
      "session_id": "abc123",
      "events": [
        {
          "channel": "facebook",
          "campaign": "campanha_x",
          "medium": "cpc",
          "content": null,
          "session_id": "abc123",
          "created_at": "2025-05-01T03:09:48.000Z"
        }
      ]
    }
  ]
}
```

> ⚠️ **Importante:** É necessário realizar o upload do arquivo antes de consumir este endpoint.

## 📌 Regras de Processamento

- ✅ Cada jornada é identificada pelo campo `session_id`
- ✅ Os eventos são ordenados por `created_at`
- ✅ O primeiro e o último touch point podem repetir o canal
- ✅ No meio da jornada, canais duplicados são removidos
- ✅ A jornada sempre começa no primeiro touch point e termina no último

## 📝 Observações Importantes

- 📌 Os dados processados ficam armazenados em **memória** enquanto a aplicação estiver rodando
- 🔄 Ao reiniciar o servidor, é necessário **reenviar o arquivo** para reprocessar as jornadas
- 📂 Apenas arquivos **`.xlsx`** são aceitos no upload

## 👨‍💻 Autor

Desenvolvido como parte de um desafio técnico para vaga de **Desenvolvedor(a) Júnior**.
