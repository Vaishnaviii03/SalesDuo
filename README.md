# 🛍️ SalesDuo - Amazon Product Listing Optimizer

An AI-powered web application that optimizes Amazon product listings using advanced language models (Gemini / OpenAI).  
This project was built as part of the **SalesDuo Internship Task**.

---

## 🚀 Overview

The application allows users to input an **ASIN (Amazon Standard Identification Number)**.  
The backend automatically fetches product details (title, bullet points, and description) from the Amazon product page, then uses an **AI model** to generate improved versions.

Users can view **original vs optimized** details side-by-side in a clean React-based UI.

---

## 🧠 Features

- 🔍 **ASIN-based product fetching**
- 🤖 **AI optimization using Gemini or OpenAI**
  - Enhanced, keyword-rich **Title**
  - Rewritten **Bullet Points**
  - Improved **Product Description**
  - Suggested **3–5 new keywords**
- 💾 **Data Storage in MySQL**
  - Save all optimization histories (title, bullets, description, keywords, timestamps)
  - View all past optimizations for each ASIN
- 🪶 **Modern UI**
  - Built with React + Tailwind CSS
  - Displays original vs optimized details side-by-side

---

## 🧩 Tech Stack

| Component     | Technology Used |
|----------------|-----------------|
| Frontend       | React.js (Vite, Axios, Tailwind CSS) |
| Backend        | Node.js + Express |
| AI Integration | Gemini API / OpenAI API |
| Database       | MySQL |
| Version Control | Git + GitHub |

---

## ⚙️ Installation and Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/<your-username>/SalesDuo.git
cd SalesDuo
```
Start the backend:

```bash

npm run dev
# The backend will run on http://localhost:5000/
```
```bash

cd ../frontend
npm install
```
Create a file named .env in the /frontend directory with the backend URL:

```bash

VITE_BACKEND_URL=http://localhost:5000
```
---

## 💡 AI Optimization Prompt

The core logic for optimization is driven by the following structured prompt, ensuring outputs are **keyword-rich**, **Amazon-compliant**, and **persuasive**:

> “You are an Amazon listing optimization expert. Given the product title, bullet points, and description, generate an improved version that is keyword-rich, compliant with Amazon guidelines, and persuasive. Provide:
> 
> 1.  An improved title
> 2.  5 rewritten bullet points
> 3.  An enhanced description
> 4.  3–5 new keyword suggestions.”
---

## 💾 Database Schema

**Table: `optimizations`**

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `INT` (Primary Key, Auto Increment) | Record ID |
| `asin` | `VARCHAR(20)` | Amazon Product ASIN |
| `title_original` | `TEXT` | Original product title |
| `title_optimized` | `TEXT` | AI optimized title |
| `bullets_original` | `TEXT` | Original bullet points |
| `bullets_optimized` | `TEXT` | Optimized bullet points |
| `description_original` | `TEXT` | Original description |
| `description_optimized` | `TEXT` | AI optimized description |
| `keywords` | `TEXT` | Suggested new keywords |
| `created_at` | `TIMESTAMP` | Time of optimization |

---

## ✍️ Author & License

| **Author** | **Vaishnavi Pandey** |
| :--- | :--- |
| **LinkedIn** | [LinkedIn](https://www.linkedin.com/in/vaishnavi-pandey-2704a5271/)] |
| **GitHub** | [[GitHub Profile](https://github.com/Vaishnaviii03)] |

This project is for **educational and internship evaluation purposes** under SalesDuo. Feel free to fork and explore further improvements.
---

## 🗺️ Project Structure
