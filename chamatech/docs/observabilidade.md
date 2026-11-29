# Observabilidade — ChamaTech

A observabilidade da API é realizada através da exposição de métricas no endpoint /metrics, coletadas pelo Prometheus e visualizadas no Grafana.

## Configuração

- Endpoint da API: GET /metrics (instrumentado com prometheus-client).
- Coleta (observability/prometheus.yml): Scrape configurado a cada 15s apontando para o serviço backend:8000.
- Dashboard (observability/grafana/chamatech-dashboard.json): Painel provisionado com três métricas principais:
  1. Requisições por Segundo (RPS): Taxa de tráfego por rota (http_requests_total).
  2. Latência das Requisições (p95): Tempo de resposta no percentil 95 (http_request_duration_seconds_bucket).
  3. Taxa de Erros HTTP (4xx / 5xx): Monitoramento de falhas de cliente e servidor.