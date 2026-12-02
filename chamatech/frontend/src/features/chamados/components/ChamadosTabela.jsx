import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight, MoreHorizontal, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatarDataHora, tempoRelativo } from "../lib/formatadores";
import { situacaoSla } from "../lib/sla";
import { ORDEM_STATUS, PRIORIDADE, STATUS } from "../types";
import { PrioridadeBadge, SlaBadge, StatusBadge } from "./Badges";

function Ordenavel({ column, children }) {
  return (
    <button
      className="-ml-1 inline-flex cursor-pointer items-center gap-1 rounded px-1 uppercase hover:text-foreground"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      {children}
      <ArrowUpDown className="size-3" />
    </button>
  );
}

export function ChamadosTabela({ chamados, ehAtendente, aoAlterarStatus }) {
  const navigate = useNavigate();
  const [sorting, setSorting] = useState([{ id: "atualizadoEm", desc: true }]);

  const colunas = useMemo(
    () => [
      {
        accessorKey: "codigo",
        header: ({ column }) => <Ordenavel column={column}>Código</Ordenavel>,
        sortingFn: (a, b) => a.original.id - b.original.id,
        cell: ({ getValue }) => <span className="font-mono text-xs text-muted-foreground">{getValue()}</span>,
      },
      {
        accessorKey: "titulo",
        header: "Chamado",
        cell: ({ row }) => (
          <div className="max-w-[22rem] min-w-[12rem]">
            <p className="truncate font-medium">{row.original.titulo}</p>
            <p className="truncate text-xs text-muted-foreground">{row.original.usuarioNome}</p>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: ({ column }) => <Ordenavel column={column}>Status</Ordenavel>,
        sortingFn: (a, b) => ORDEM_STATUS.indexOf(a.original.status) - ORDEM_STATUS.indexOf(b.original.status),
        cell: ({ getValue }) => <StatusBadge status={getValue()} />,
      },
      {
        accessorKey: "prioridade",
        header: ({ column }) => <Ordenavel column={column}>Prioridade</Ordenavel>,
        sortingFn: (a, b) => (PRIORIDADE[a.original.prioridade]?.peso ?? 0) - (PRIORIDADE[b.original.prioridade]?.peso ?? 0),
        cell: ({ getValue }) => <PrioridadeBadge prioridade={getValue()} />,
      },
      {
        id: "sla",
        header: ({ column }) => <Ordenavel column={column}>SLA</Ordenavel>,
        accessorFn: (c) => situacaoSla(c).restanteMs,
        cell: ({ row }) => <SlaBadge chamado={row.original} />,
      },
      {
        id: "responsavel",
        header: "Responsável",
        cell: () => <span className="text-xs text-muted-foreground" title="Requer API (responsável)">Não atribuído</span>,
      },
      {
        accessorKey: "atualizadoEm",
        header: ({ column }) => <Ordenavel column={column}>Atualizado</Ordenavel>,
        sortingFn: (a, b) => new Date(a.original.atualizadoEm) - new Date(b.original.atualizadoEm),
        cell: ({ getValue }) => (
          <span className="text-xs text-muted-foreground" title={formatarDataHora(getValue())}>
            {tempoRelativo(getValue())}
          </span>
        ),
      },
      ...(ehAtendente
        ? [
            {
              id: "acoes",
              header: "",
              cell: ({ row }) => (
                <div onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-8" aria-label="Ações">
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Mover para</DropdownMenuLabel>
                      {ORDEM_STATUS.filter((s) => s !== row.original.status).map((s) => (
                        <DropdownMenuItem key={s} onSelect={() => aoAlterarStatus(row.original.id, s)}>
                          <span className="size-2 rounded-full" style={{ background: STATUS[s].cor }} />
                          {STATUS[s].label}
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem disabled>
                        <UserPlus /> Atribuir técnico (requer API)
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ),
            },
          ]
        : []),
    ],
    [ehAtendente, aoAlterarStatus]
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const tabela = useReactTable({
    data: chamados,
    columns: colunas,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
    autoResetPageIndex: true,
  });

  const { pageIndex, pageSize } = tabela.getState().pagination;
  const total = chamados.length;

  return (
    <div className="vidro rounded-2xl border border-white/60 dark:border-white/10">
      <Table>
        <TableHeader>
          {tabela.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id} className="hover:bg-transparent">
              {hg.headers.map((h) => (
                <TableHead key={h.id}>{h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {tabela.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={colunas.length} className="h-32 text-center text-muted-foreground">
                Nenhum chamado encontrado com esses filtros.
              </TableCell>
            </TableRow>
          ) : (
            tabela.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="cursor-pointer" onClick={() => navigate(`/chamado/${row.original.id}`)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <div className="flex items-center justify-between gap-2 border-t px-4 py-3 text-sm text-muted-foreground">
        <span>
          {total === 0 ? "0 chamados" : `${pageIndex * pageSize + 1}–${Math.min((pageIndex + 1) * pageSize, total)} de ${total}`}
        </span>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" className="size-8" onClick={() => tabela.previousPage()} disabled={!tabela.getCanPreviousPage()} aria-label="Página anterior">
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon" className="size-8" onClick={() => tabela.nextPage()} disabled={!tabela.getCanNextPage()} aria-label="Próxima página">
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
