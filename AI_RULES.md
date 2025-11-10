# Regras de Desenvolvimento e Pilha de Tecnologia

Este documento descreve a pilha de tecnologia (Tech Stack) utilizada nesta aplicação e estabelece regras claras para o uso de bibliotecas e padrões de codificação.

## 1. Pilha de Tecnologia (Tech Stack)

A aplicação é construída com as seguintes tecnologias principais:

*   **Frontend Framework:** React (utilizando componentes funcionais e Hooks).
*   **Linguagem:** TypeScript para garantir tipagem estática e maior robustez.
*   **Estilização:** Tailwind CSS para um desenvolvimento rápido e responsivo, utilizando classes de utilidade.
*   **Build Tool:** Vite.
*   **Inteligência Artificial:** Google Gemini API (`@google/genai`) para geração de imagens (Imagen) e composição/edição de imagens (Gemini 2.5 Flash).
*   **Manipulação de Imagem (Cliente):** `html-to-image` para capturar e exportar o conteúdo do painel de pré-visualização no modo 'Usar Imagem Pronta'.
*   **Ícones:** Lucide-react (padrão preferencial, embora alguns ícones sejam SVGs inline no momento).
*   **Gerenciamento de Estado:** Hooks nativos do React (`useState`, `useCallback`, `useRef`).

## 2. Regras de Uso de Bibliotecas

Para manter a simplicidade e a elegância do código, siga estas regras ao adicionar ou modificar funcionalidades:

| Categoria | Biblioteca Obrigatória | Regra de Uso |
| :--- | :--- | :--- |
| **Estilização** | Tailwind CSS | **Exclusivo.** Não use CSS customizado, módulos CSS ou outras bibliotecas de estilo (ex: Styled Components). |
| **Componentes UI** | shadcn/ui (Radix UI) | Use componentes pré-construídos do shadcn/ui sempre que possível para elementos como botões, sliders, etc. |
| **Geração de Imagem** | `@google/genai` | Use esta biblioteca para todas as chamadas de API de IA (geração, edição, composição). |
| **Exportação de Imagem (Cliente)** | `html-to-image` | Use esta biblioteca para converter o DOM do painel de edição em uma imagem PNG/JPEG para download. |
| **Ícones** | Lucide-react | Use Lucide-react para todos os novos ícones. |
| **Gerenciamento de Estado** | Hooks Nativos do React | Não instale bibliotecas externas de gerenciamento de estado (ex: Redux, Zustand). |