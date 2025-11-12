import { useState } from 'react';
import { Plus, Edit2, Trash2, GripVertical, EyeOff } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Checkbox } from './ui/checkbox';
import { Card as CardType } from '../types';
import { useDrag, useDrop } from 'react-dnd';
import { toast } from 'sonner';
import { createContent, updateContent, deleteContent, ContentDto } from '../../shared/api/contents';
import { getDefaultLogoUrl } from '../../shared/lib/logo';

const CARD_ITEM = 'CARD_ITEM';

type DragItem = {
  id: number;
  fromCategoryId: number;
};

interface SortableCardProps {
  card: CardType;
  index: number;
  categoryId: number;
  onEdit: (card: CardType) => void;
  onDelete: (id: number) => void;
  onCardDrop: (payload: { cardId: number; fromCategoryId: number; toCategoryId: number; toIndex: number }) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}

function SortableCard({
  card,
  index,
  categoryId,
  onEdit,
  onDelete,
  onCardDrop,
  onDragStart,
  onDragEnd,
}: SortableCardProps) {
  const [{ isDragging }, drag, preview] = useDrag(
    () => ({
      type: CARD_ITEM,
      item: () => {
        onDragStart();
        return { id: card.id, fromCategoryId: categoryId } as DragItem;
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
      end: (item, monitor) => {
        const result = monitor.getDropResult<{ categoryId: number; index: number }>();
        if (item && result) {
          onCardDrop({
            cardId: item.id,
            fromCategoryId: item.fromCategoryId,
            toCategoryId: result.categoryId,
            toIndex: result.index,
          });
        }
        onDragEnd();
      },
    }),
    [card.id, categoryId, onCardDrop, onDragEnd, onDragStart]
  );

  const [, drop] = useDrop(() => ({
    accept: CARD_ITEM,
    drop: (_item, monitor) => {
      if (monitor.didDrop()) return undefined;
      return { categoryId, index };
    },
  }), [categoryId, index]);

  return (
    <div
      ref={(node) => preview(drop(node))}
      className={`flex items-center gap-3 p-3 transition-all duration-200 ${
        isDragging ? 'opacity-50 scale-95' : ''
      }`}
      style={{
        background: 'var(--md-sys-color-surface-container-high)',
        borderRadius: 'var(--radius-medium)',
        border: '1px solid var(--md-sys-color-outline-variant)',
        boxShadow: isDragging ? 'var(--elevation-3)' : 'none',
      }}
    >
      <div
        ref={drag}
        className="cursor-move p-1.5 -ml-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        style={{ cursor: 'grab' }}
      >
        <GripVertical
          className="w-4 h-4"
          style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
        />
      </div>

      {card.icon && (
        <div
          className="w-10 h-10 flex items-center justify-center overflow-hidden"
          style={{
            borderRadius: 'var(--radius-medium)',
            background: 'var(--md-sys-color-surface-container-lowest)',
            border: '1px solid var(--md-sys-color-outline-variant)',
          }}
        >
          <img
            src={card.icon}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4
            className="truncate"
            style={{
              color: 'var(--md-sys-color-on-surface)',
            }}
          >
            {card.title}
          </h4>
          {card.adminOnly && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{
                background: '#FCE7F3',
                color: '#BE185D',
                fontSize: '0.7rem',
              }}
            >
              <EyeOff className="w-3 h-3" />
              <span>私密</span>
            </span>
          )}
        </div>
        <p
          className="truncate text-sm"
          style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
        >
          {card.url}
        </p>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => onEdit(card)}
        className="rounded-full w-9 h-9 p-0 hover:bg-purple-50 dark:hover:bg-white/5"
        style={{ color: '#7C3AED' }}
      >
        <Edit2 className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => onDelete(card.id)}
        className="rounded-full w-9 h-9 p-0 hover:bg-black/5 dark:hover:bg-white/5"
        style={{ color: 'var(--md-sys-color-error)' }}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}

interface CardManagerProps {
  categoryId: number;
  cards: CardType[];
  onUpdateCards: (cards: CardType[]) => void;
  onReload: () => void;
  onCardDrop: (payload: { cardId: number; fromCategoryId: number; toCategoryId: number; toIndex: number }) => void;
  onCardDragStart: () => void;
  onCardDragEnd: () => void;
}

export function CardManager({
  categoryId,
  cards,
  onUpdateCards,
  onReload,
  onCardDrop,
  onCardDragStart,
  onCardDragEnd,
}: CardManagerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CardType | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    url: '',
    icon: '',
    description: '',
    adminOnly: false,
  });

  const mapContentToCard = (item: ContentDto): CardType => ({
    id: item.id,
    title: item.title,
    url: item.url || '',
    icon: item.icon_url || null,
    description: item.summary || '',
    adminOnly: item.is_admin_only,
    order: item.sort_order,
    categoryId: item.category_id ?? categoryId,
  });

  const handleAdd = () => {
    setEditingCard(null);
    setFormData({
      title: '',
      url: '',
      icon: '',
      description: '',
      adminOnly: false,
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (card: CardType) => {
    setEditingCard({ ...card });
    setFormData({
      title: card.title,
      url: card.url,
      icon: card.icon || '',
      description: card.description,
      adminOnly: card.adminOnly,
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.url.trim()) return;

    const trimmedIcon = formData.icon.trim();
    const resolvedIcon =
      trimmedIcon || getDefaultLogoUrl(formData.url.trim());

    const payload = {
      title: formData.title.trim(),
      summary: formData.description.trim() || null,
      category_id: categoryId,
      url: formData.url.trim(),
      icon_url: resolvedIcon,
      is_admin_only: formData.adminOnly,
      sort_order: editingCard ? editingCard.order : cards.length,
    };

    try {
      if (editingCard) {
        const updated = await updateContent(editingCard.id, payload);
        onUpdateCards(
          cards.map((card) => (card.id === editingCard.id ? mapContentToCard(updated) : card))
        );
        toast.success('卡片已更新');
      } else {
        const created = await createContent(payload);
        onUpdateCards([...cards, mapContentToCard(created)]);
        toast.success('卡片已创建');
      }
      setIsDialogOpen(false);
      onReload();
    } catch (error) {
      console.error(error);
      toast.error('保存卡片失败');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个卡片吗？')) return;
    try {
      await deleteContent(id);
      onUpdateCards(cards.filter((card) => card.id !== id));
      toast.success('卡片已删除');
      onReload();
    } catch (error) {
      console.error(error);
      toast.error('删除卡片失败');
    }
  };

  const [, dropZone] = useDrop(() => ({
    accept: CARD_ITEM,
    drop: (_item, monitor) => {
      if (monitor.didDrop()) return undefined;
      return { categoryId, index: cards.length };
    },
  }), [categoryId, cards.length]);

  return (
    <div className="space-y-3">
      <Button
        onClick={handleAdd}
        size="sm"
        className="w-full h-10 gap-2 hover:scale-105 transition-all border-0"
        style={{
          borderRadius: 'var(--radius-medium)',
          color: '#7C3AED',
          background: '#EDE9FE',
          boxShadow: '0 2px 8px rgba(124, 58, 237, 0.15)',
        }}
      >
        <Plus className="w-4 h-4" />
        添加卡片
      </Button>

      <div ref={dropZone} className="space-y-2">
        {cards.map((card, index) => (
          <SortableCard
            key={card.id}
            card={card}
            index={index}
            categoryId={categoryId}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onCardDrop={onCardDrop}
            onDragStart={onCardDragStart}
            onDragEnd={onCardDragEnd}
          />
        ))}

        {cards.length === 0 && (
          <div
            className="py-12 text-center rounded-lg border-2 border-dashed"
            style={{
              color: 'var(--md-sys-color-on-surface-variant)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            <div
              className="w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center"
              style={{
                background: 'var(--md-sys-color-surface-container-highest)',
              }}
            >
              <Plus
                className="w-6 h-6"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              />
            </div>
            <p style={{ fontSize: '0.875rem' }}>
              暂无卡片，点击上方按钮添加
            </p>
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent
          className="gap-6 max-w-lg"
          style={{
            background: 'var(--md-sys-color-surface-container-high)',
            borderRadius: 'var(--radius-extra-large)',
            border: 'none',
            boxShadow: 'var(--elevation-3)',
          }}
        >
          <DialogHeader>
            <DialogTitle
              className="text-2xl"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              {editingCard ? '编辑卡片' : '添加卡片'}
            </DialogTitle>
            <DialogDescription style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              {editingCard ? '修改网站卡片信息' : '添加新的网站卡片'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="card-title"
                style={{ color: 'var(--md-sys-color-on-surface)' }}
              >
                标题 <span style={{ color: 'var(--md-sys-color-error)' }}>*</span>
              </Label>
              <Input
                id="card-title"
                key={editingCard ? `card-title-${editingCard.id}` : 'card-new'}
                autoComplete="off"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="请输入标题"
                className="h-11"
                style={{
                  borderRadius: 'var(--radius-medium)',
                  background: 'var(--md-sys-color-surface-container-highest)',
                  border: '1px solid var(--md-sys-color-outline)',
                }}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="card-url"
                style={{ color: 'var(--md-sys-color-on-surface)' }}
              >
                网址 <span style={{ color: 'var(--md-sys-color-error)' }}>*</span>
              </Label>
              <Input
                id="card-url"
                key={editingCard ? `card-url-${editingCard.id}` : 'card-url-new'}
                autoComplete="off"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://example.com"
                className="h-11"
                style={{
                  borderRadius: 'var(--radius-medium)',
                  background: 'var(--md-sys-color-surface-container-highest)',
                  border: '1px solid var(--md-sys-color-outline)',
                }}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="card-icon"
                style={{ color: 'var(--md-sys-color-on-surface)' }}
              >
                图标 URL
              </Label>
              <Input
                id="card-icon"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                placeholder="图标地址（选填）"
                className="h-11"
                style={{
                  borderRadius: 'var(--radius-medium)',
                  background: 'var(--md-sys-color-surface-container-highest)',
                  border: '1px solid var(--md-sys-color-outline)',
                }}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="card-description"
                style={{ color: 'var(--md-sys-color-on-surface)' }}
              >
                描述
              </Label>
              <Input
                id="card-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="请输入描述（选填）"
                className="h-11"
                style={{
                  borderRadius: 'var(--radius-medium)',
                  background: 'var(--md-sys-color-surface-container-highest)',
                  border: '1px solid var(--md-sys-color-outline)',
                }}
              />
            </div>

            <div
              className="flex items-center space-x-3 p-4 rounded-lg"
              style={{
                background: 'var(--md-sys-color-surface-container)',
                border: '1px solid var(--md-sys-color-outline-variant)',
              }}
            >
              <Checkbox
                id="card-admin-only"
                checked={formData.adminOnly}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, adminOnly: checked as boolean })
                }
              />
              <div className="flex-1">
                <Label
                  htmlFor="card-admin-only"
                  className="cursor-pointer"
                  style={{ color: 'var(--md-sys-color-on-surface)' }}
                >
                  仅管理员可见
                </Label>
                <p
                  className="text-sm mt-1"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                >
                  启用后，此卡片仅在管理员登录时显示
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="h-10 px-6"
              style={{
                borderRadius: 'var(--radius-large)',
                border: '1px solid var(--md-sys-color-outline)',
                color: 'var(--md-sys-color-primary)',
                background: 'transparent',
              }}
            >
              取消
            </Button>
            <Button
              onClick={handleSave}
              disabled={!formData.title.trim() || !formData.url.trim()}
              className="h-10 px-6 border-0 transition-all hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-large)',
                boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
              }}
            >
              {editingCard ? '保存' : '创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
