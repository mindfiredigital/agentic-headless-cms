'use client';

import Link from 'next/link';
import { ArrowLeft, Bot, Sparkles, Cpu, Lightbulb } from 'lucide-react';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/shared-ui';

export function AgentsView() {
  return (
    <div className="space-y-6 w-full min-w-0 max-w-5xl mx-auto">
      {/* Breadcrumbs */}
      <Breadcrumbs
        variant="text"
        size="sm"
        className="p-0 bg-transparent"
        items={[
          { label: 'Dashboard', href: '/' },
          { label: 'Autonomous Agents' },
        ]}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Bot className="size-4" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Autonomous Agents
            </h1>
            <Badge
              variant="outline"
              size="sm"
              className="text-xs font-semibold border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
            >
              Under Development
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Autonomous AI agents for automated content drafting, SEO
            optimization, and intelligent schema assistance.
          </p>
        </div>
      </div>

      {/* In-shell Overview Card */}
      <Card className="border-border/70 shadow-xs">
        <CardHeader className="text-center pb-2 pt-8">
          <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3 shadow-xs">
            <Bot className="size-7" />
          </div>
          <CardTitle className="text-xl font-bold text-foreground">
            AI Content Agents are Coming Soon
          </CardTitle>
          <CardDescription className="max-w-md mx-auto text-sm text-muted-foreground mt-1.5">
            We are building native agentic workflows to help teams generate
            localized variants, summarize long-form articles, and auto-populate
            structured content schemas.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto my-6">
            <div className="p-4 rounded-xl border border-border/60 bg-muted/20 text-center space-y-1.5">
              <div className="size-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto">
                <Sparkles className="size-4" />
              </div>
              <div className="text-xs font-semibold text-foreground">
                Content Drafting
              </div>
              <div className="text-xs text-muted-foreground">
                Draft and refine copy across collections.
              </div>
            </div>
            <div className="p-4 rounded-xl border border-border/60 bg-muted/20 text-center space-y-1.5">
              <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                <Cpu className="size-4" />
              </div>
              <div className="text-xs font-semibold text-foreground">
                SEO Optimization
              </div>
              <div className="text-xs text-muted-foreground">
                Automated metadata, slugs, and alt tags.
              </div>
            </div>
            <div className="p-4 rounded-xl border border-border/60 bg-muted/20 text-center space-y-1.5">
              <div className="size-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
                <Lightbulb className="size-4" />
              </div>
              <div className="text-xs font-semibold text-foreground">
                Schema Assistant
              </div>
              <div className="text-xs text-muted-foreground">
                Smart suggestions for models and fields.
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link href="/">
                <ArrowLeft className="size-3.5" />
                Return to Dashboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
