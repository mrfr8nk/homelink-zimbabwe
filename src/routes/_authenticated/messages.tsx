import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/site/Navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, MessageCircle } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/messages")({
  validateSearch: (s: Record<string, unknown>) => ({ c: (s.c as string) || "" }),
  component: MessagesPage,
});

function MessagesPage() {
  const { user } = useAuth();
  const { c: initial } = Route.useSearch();
  const [active, setActive] = useState<string>(initial);
  const qc = useQueryClient();

  const { data: convos } = useQuery({
    queryKey: ["convos", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("conversations")
        .select(
          "id,property_id,tenant_id,landlord_id,last_message_at, property:properties(title), tenant:profiles!conversations_tenant_id_fkey(full_name), landlord:profiles!conversations_landlord_id_fkey(full_name)"
        )
        .or(`tenant_id.eq.${user!.id},landlord_id.eq.${user!.id}`)
        .order("last_message_at", { ascending: false });
      return data ?? [];
    },
  });

  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel("rt-convos")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        () => {
          qc.invalidateQueries({ queryKey: ["msgs"] });
          qc.invalidateQueries({ queryKey: ["convos"] });
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [user, qc]);

  return (
    <div className="relative min-h-screen">
      <Navbar />
      <main className="relative max-w-7xl mx-auto px-4 pt-28 pb-10">
        <h1 className="font-display text-3xl font-bold mb-6">Messages</h1>
        <div className="grid md:grid-cols-[320px_1fr] gap-4 h-[calc(100vh-220px)]">
          <aside className="glass rounded-3xl p-3 overflow-y-auto">
            {convos && convos.length > 0 ? (
              convos.map((c: any) => {
                const other =
                  c.tenant_id === user?.id ? c.landlord?.full_name : c.tenant?.full_name;
                return (
                  <button
                    key={c.id}
                    onClick={() => setActive(c.id)}
                    className={`w-full text-left p-3 rounded-2xl transition ${
                      active === c.id ? "bg-primary/10" : "hover:bg-card/40"
                    }`}
                  >
                    <p className="font-semibold text-sm truncate">{other ?? "User"}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {c.property?.title ?? "Conversation"}
                    </p>
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">
                <MessageCircle className="size-8 mx-auto mb-2 opacity-50" />
                No conversations yet
              </div>
            )}
          </aside>

          <section className="glass rounded-3xl flex flex-col overflow-hidden">
            {active ? <ChatThread conversationId={active} /> : (
              <div className="flex-1 grid place-items-center text-muted-foreground text-sm">
                Select a conversation
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function ChatThread({ conversationId }: { conversationId: string }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: messages } = useQuery({
    queryKey: ["msgs", conversationId],
    queryFn: async () => {
      const { data } = await supabase
        .from("messages")
        .select("id,sender_id,body,created_at")
        .eq("conversation_id", conversationId)
        .order("created_at");
      return data ?? [];
    },
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    const body = text;
    setText("");
    await supabase.from("messages").insert({
      conversation_id: conversationId,
      sender_id: user.id,
      body,
    });
    await supabase
      .from("conversations")
      .update({ last_message_at: new Date().toISOString() })
      .eq("id", conversationId);
  };

  return (
    <>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3">
        {messages?.map((m) => {
          const mine = m.sender_id === user?.id;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                  mine ? "bg-primary text-primary-foreground" : "bg-card"
                }`}
              >
                <p>{m.body}</p>
                <p className="text-[10px] opacity-60 mt-1">
                  {format(new Date(m.created_at), "p")}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={send} className="p-3 border-t border-border flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
        />
        <Button type="submit" size="icon">
          <Send className="size-4" />
        </Button>
      </form>
    </>
  );
}
