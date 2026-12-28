# Fisioterapia HRQ

Programa de registro para a fisioterapia hospitalar: UCIN, Pediatria, Adulto e Obstetrícia.

## Usar
Abra `index.html` em um site ou servidor. Para usar sem internet, abra o arquivo único `Fisioterapia HRQ.html` com dois cliques no Chrome ou no Edge.
Os pacientes iniciais são fictícios. Em Dados, toque em "Começar a usar" para apagá-los.

## Onde ficam os dados
Somente no navegador de cada aparelho. Não há login, servidor nem cópia automática. Exporte o backup em Dados ao fim de cada plantão.
Nunca coloque backup ou dado de paciente neste repositório.

## Arquivos
- `seed.js`: setores, faixas padrão, fichas e pacientes de exemplo
- `app.js`: telas, alertas e geração de texto
- `motor.js`: fisioterapia motora
- `extra.js`: avaliação inicial, obstetrícia, documentos, impressão, backup
- `vent.js` e `ocr/`: leitura da tela do ventilador (Tesseract.js, licença Apache 2.0)
- `styles.css`: aparência

## Continuar em outra conta do Claude
Envie o ZIP e escreva: "Este é o código do programa Fisioterapia HRQ. Leia o README e os arquivos, publique como artefato com a permissão de downloads e mantenha as chaves de dados existentes."

## Revisão clínica
Faixas de alerta, escalas, critérios de segurança e marcos do desenvolvimento são apoio e precisam ser validados pela equipe antes do uso assistencial.
