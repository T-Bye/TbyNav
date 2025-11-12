import { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Edit2, Trash2, GripVertical, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { Category, Card as CardType } from '../types';
import { CardManager } from './CardManager';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { toast } from 'sonner';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../../shared/api/categories';
import { listContents, ContentDto, updateContent, createContent } from '../../shared/api/contents';

const CATEGORY_ITEM = 'CATEGORY';

type CardDropPayload = {
  cardId: number;
  fromCategoryId: number;
  toCategoryId: number;
  toIndex: number;
};

interface DraggableCategoryProps {
  category: Category;
  index: number;
  moveCategory: (fromIndex: number, toIndex: number) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onEdit: (category: Category) => void;
  onDelete: (id: number) => void;
  onToggle: (id: number) => void;
  isExpanded: boolean;
  onUpdateCards: (categoryId: number, cards: CardType[]) => void;
  onReload: () => void;
  onCardDrop: (payload: CardDropPayload) => void;
  onCardDragStart: () => void;
  onCardDragEnd: () => void;
}

function DraggableCategory({
  category,
  index,
  moveCategory,
  onDragStart,
  onDragEnd,
  onEdit,
  onDelete,
  onToggle,
  isExpanded,
  onUpdateCards,
  onReload,
  onCardDrop,
  onCardDragStart,
  onCardDragEnd,
}: DraggableCategoryProps) {
  const [{ isDragging }, drag, preview] = useDrag(
    () => ({
      type: CATEGORY_ITEM,
      item: () => {
        onDragStart();
        return { index };
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
      end: () => {
        onDragEnd();
      },
    }),
    [index, onDragEnd, onDragStart]
  );

  const [, drop] = useDrop({
    accept: CATEGORY_ITEM,
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        moveCategory(item.index, index);
        item.index = index;
      }
    },
  });

  return (
    <div
      ref={(node) => preview(drop(node))}
      className={`transition-all duration-200 ${isDragging ? 'opacity-50 scale-95' : ''}`}
      style={{
        background: 'var(--md-sys-color-surface-container-low)',
        borderRadius: 'var(--radius-large)',
        boxShadow: isDragging ? 'var(--elevation-4)' : 'var(--elevation-1)',
        overflow: 'hidden',
        border: '1px solid var(--md-sys-color-outline-variant)',
      }}
    >
      <div className="flex items-center gap-2 p-4">
        <div
          ref={drag}
          className="cursor-move p-2 -ml-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          <GripVertical
            className="w-5 h-5"
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
          />
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onToggle(category.id)}
          className="p-2 h-auto rounded-lg hover:bg-purple-50 dark:hover:bg-white/5"
        >
          {isExpanded ? (
            <ChevronDown
              className="w-5 h-5 transition-transform"
              style={{ color: '#7C3AED' }}
            />
          ) : (
            <ChevronRight
              className="w-5 h-5 transition-transform"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            />
          )}
        </Button>

        <div className="flex-1 min-w-0">
          <h3
            className="truncate"
            style={{
              color: 'var(--md-sys-color-on-surface)',
            }}
          >
            {category.name}
          </h3>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
            style={{
              color: '#7C3AED',
              background: '#EDE9FE',
              fontSize: '0.75rem',
            }}
          >
            {category.cards.length} 个卡片
          </span>
          {category.adminOnly && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{
                color: '#9D174D',
                background: '#FCE7F3',
                fontSize: '0.75rem',
              }}
            >
              仅管理员
            </span>
          )}
        </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(category)}
          className="rounded-full w-10 h-10 p-0 hover:bg-purple-50 dark:hover:bg-white/5"
          style={{ color: '#7C3AED' }}
        >
          <Edit2 className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(category.id)}
          className="rounded-full w-10 h-10 p-0 hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: 'var(--md-sys-color-error)' }}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      {isExpanded && (
        <div
          className="p-4 pt-2 border-t"
          style={{
            background: 'var(--md-sys-color-surface-container)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <CardManager
            categoryId={category.id}
            cards={category.cards}
            onUpdateCards={(cards) => onUpdateCards(category.id, cards)}
            onReload={onReload}
            onCardDrop={onCardDrop}
            onCardDragStart={onCardDragStart}
            onCardDragEnd={onCardDragEnd}
          />
        </div>
      )}
    </div>
  );
}

export function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [categoryAdminOnly, setCategoryAdminOnly] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const categoriesRef = useRef<Category[]>([]);
  const categoryOrderBeforeDragRef = useRef<Map<number, number> | null>(null);
  const cardOrderBeforeDragRef = useRef<Map<number, { categoryId: number; order: number }> | null>(null);
  const cardDragChangedRef = useRef(false);
  const cardDragAffectedCategoriesRef = useRef<Set<number>>(new Set());

  const syncState = (updater: (prev: Category[]) => Category[]) => {
    setCategories((prev) => {
      const next = updater(prev);
      categoriesRef.current = next;
      return next;
    });
  };

  const mapCard = (item: ContentDto): CardType => ({
    id: item.id,
    title: item.title,
    url: item.url || '',
    icon: item.icon_url || null,
    description: item.summary || '',
    adminOnly: item.is_admin_only,
    order: item.sort_order,
    categoryId: item.category_id ?? 0,
  });

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const [categoryList, contents] = await Promise.all([listCategories(), listContents()]);
      const mapped = categoryList.map((cat) => ({
        id: cat.id,
        name: cat.name,
        description: cat.description,
        order: cat.sort_order,
        adminOnly: cat.is_admin_only,
        cards: contents
          .filter((item) => item.category_id === cat.id)
          .sort((a, b) => a.sort_order - b.sort_order)
          .map(mapCard),
      }));
      categoriesRef.current = mapped;
      setCategories(mapped);
    } catch (error) {
      console.error(error);
      toast.error('加载分类失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleAdd = () => {
    setEditingCategory(null);
    setCategoryName('');
    setCategoryDescription('');
    setCategoryAdminOnly(false);
    setIsDialogOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory({ ...category, cards: [...category.cards] });
    setCategoryName(category.name);
    setCategoryDescription(category.description || '');
    setCategoryAdminOnly(category.adminOnly);
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!categoryName.trim()) return;
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          name: categoryName,
          description: categoryDescription,
          is_admin_only: categoryAdminOnly,
        });
        toast.success('分类已更新');
      } else {
        await createCategory({
          name: categoryName,
          sort_order: categories.length,
          description: categoryDescription,
          is_admin_only: categoryAdminOnly,
        });
        toast.success('分类已创建');
      }
      setIsDialogOpen(false);
      loadCategories();
    } catch (error) {
      console.error(error);
      toast.error('保存分类失败');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个分类吗？')) return;
    try {
      await deleteCategory(id);
      toast.success('分类已删除');
      loadCategories();
    } catch (error) {
      console.error(error);
      toast.error('删除分类失败');
    }
  };

  const handleUpdateCards = (categoryId: number, cards: CardType[]) => {
    syncState((prev) =>
      prev.map((category) =>
        category.id === categoryId
          ? { ...category, cards }
          : category
      )
    );
  };

  const persistCardUpdates = useCallback(
    async (updates: Array<{ id: number; payload: { category_id?: number; sort_order?: number } }>) => {
      if (!updates.length) return;
      try {
        await Promise.all(updates.map(({ id, payload }) => updateContent(id, payload)));
        toast.success('排序已保存');
      } catch (error) {
        console.error(error);
        toast.error('同步排序失败，已自动刷新');
        loadCategories();
      }
    },
    [loadCategories]
  );

  const handleCardDragStart = useCallback(() => {
    const snapshot = new Map<number, { categoryId: number; order: number }>();
    categoriesRef.current.forEach((cat) => {
      cat.cards.forEach((card, idx) => {
        snapshot.set(card.id, { categoryId: cat.id, order: idx });
      });
    });
    cardOrderBeforeDragRef.current = snapshot;
    cardDragChangedRef.current = false;
    cardDragAffectedCategoriesRef.current = new Set();
  }, []);

  const handleCardDragEnd = useCallback(() => {
    if (!cardOrderBeforeDragRef.current || !cardDragChangedRef.current) {
      cardOrderBeforeDragRef.current = null;
      cardDragAffectedCategoriesRef.current = new Set();
      cardDragChangedRef.current = false;
      return;
    }

    const beforeLookup = cardOrderBeforeDragRef.current;
    const affectedIds = cardDragAffectedCategoriesRef.current;
    cardOrderBeforeDragRef.current = null;
    cardDragAffectedCategoriesRef.current = new Set();
    cardDragChangedRef.current = false;

    const updates: Array<{ id: number; payload: { category_id?: number; sort_order?: number } }> = [];
    categoriesRef.current.forEach((cat) => {
      if (affectedIds.size && !affectedIds.has(cat.id)) {
        return;
      }
      cat.cards.forEach((card, idx) => {
        const before = beforeLookup.get(card.id);
        const payload: { category_id?: number; sort_order?: number } = {};
        if (!before || before.categoryId !== cat.id) {
          payload.category_id = cat.id;
        }
        if (!before || before.order !== idx) {
          payload.sort_order = idx;
        }
        if (Object.keys(payload).length) {
          updates.push({ id: card.id, payload });
        }
      });
    });

    void persistCardUpdates(updates);
  }, [persistCardUpdates]);

  const handleCardDrop = ({ cardId, fromCategoryId, toCategoryId, toIndex }: CardDropPayload) => {
    let changed = false;
    syncState((prev) => {
      const clone = prev.map((cat) => ({ ...cat, cards: [...cat.cards] }));
      const source = clone.find((cat) => cat.id === fromCategoryId);
      const target = clone.find((cat) => cat.id === toCategoryId);
      if (!source || !target) {
        return prev;
      }

      const fromIdx = source.cards.findIndex((card) => card.id === cardId);
      if (fromIdx < 0) {
        return prev;
      }

      const destinationIndex = Math.max(0, Math.min(toIndex, target.cards.length));

      const [movingCard] = source.cards.splice(fromIdx, 1);
      let insertIndex = destinationIndex;
      if (fromCategoryId === toCategoryId && fromIdx < destinationIndex) {
        insertIndex = destinationIndex - 1;
      }
      insertIndex = Math.max(0, Math.min(insertIndex, target.cards.length));

      const nextCard = { ...movingCard, categoryId: toCategoryId };
      target.cards.splice(insertIndex, 0, nextCard);

      if (fromCategoryId === toCategoryId) {
        target.cards = target.cards.map((card, idx) => ({ ...card, order: idx }));
      } else {
        source.cards = source.cards.map((card, idx) => ({ ...card, order: idx }));
        target.cards = target.cards.map((card, idx) => ({ ...card, order: idx }));
      }

      changed = true;
      return clone;
    });

    if (!changed) return;

    cardDragChangedRef.current = true;
    cardDragAffectedCategoriesRef.current.add(fromCategoryId);
    cardDragAffectedCategoriesRef.current.add(toCategoryId);
  };

  const moveCategory = (fromIndex: number, toIndex: number) => {
    syncState((prev) => {
      if (fromIndex < 0 || fromIndex >= prev.length) {
        return prev;
      }
      const updated = [...prev];
      const [moved] = updated.splice(fromIndex, 1);
      const clampedIndex = Math.max(0, Math.min(toIndex, updated.length));
      updated.splice(clampedIndex, 0, moved);
      return updated.map((category, idx) => ({
        ...category,
        order: idx,
      }));
    });
  };

  const reorderCategoriesOnServer = useCallback(
    async (items: Category[], beforeOrder: Map<number, number>) => {
      try {
        const tasks = items
          .map((category, idx) =>
            beforeOrder.get(category.id) === idx ? null : updateCategory(category.id, { sort_order: idx })
          )
          .filter(Boolean) as Promise<unknown>[];
        if (tasks.length) {
          await Promise.all(tasks);
          toast.success('排序已保存');
        }
      } catch (error) {
        console.error(error);
        toast.error('更新分类排序失败');
        loadCategories();
      }
    },
    [loadCategories]
  );

  const handleCategoryDragStart = useCallback(() => {
    if (!categoryOrderBeforeDragRef.current) {
      categoryOrderBeforeDragRef.current = new Map(categoriesRef.current.map((cat) => [cat.id, cat.order]));
    }
  }, []);

  const handleCategoryDragEnd = useCallback(() => {
    if (!categoryOrderBeforeDragRef.current) {
      return;
    }
    const beforeOrder = categoryOrderBeforeDragRef.current;
    categoryOrderBeforeDragRef.current = null;
    reorderCategoriesOnServer(categoriesRef.current, beforeOrder);
  }, [reorderCategoriesOnServer]);

  const handleToggle = (id: number) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  type ExportCategory = {
    name: string;
    description?: string | null;
    is_admin_only?: boolean;
    cards?: Array<{
      title: string;
      description?: string | null;
      url: string;
      icon?: string | null;
      adminOnly?: boolean;
    }>;
  };

  const handleExport = () => {
    try {
      const payload: ExportCategory[] = categories.map((cat) => ({
        name: cat.name,
        description: cat.description,
        is_admin_only: cat.adminOnly,
        cards: cat.cards.map((card) => ({
          title: card.title,
          description: card.description,
          url: card.url,
          icon: card.icon,
          adminOnly: card.adminOnly,
        })),
      }));
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `categories-${new Date().toISOString().replace(/[:T]/g, '-').split('.')[0]}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success('分类已导出');
    } catch (error) {
      console.error(error);
      toast.error('导出失败');
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!Array.isArray(data)) {
        throw new Error('JSON 必须是数组');
      }
      await importCategories(data as ExportCategory[]);
    } catch (error) {
      console.error(error);
      toast.error('导入失败，请检查文件格式');
    } finally {
      event.target.value = '';
    }
  };

  const importCategories = async (data: ExportCategory[]) => {
    if (!data.length) {
      toast.error('文件中没有分类数据');
      return;
    }
    setIsImporting(true);
    try {
      const baseOrder = categoriesRef.current.length;
      const existingNames = new Set<string>(categoriesRef.current.map((cat) => cat.name));
      let createdCount = 0;
      let skippedCategories = 0;
      for (let idx = 0; idx < data.length; idx += 1) {
        const item = data[idx];
        const name = item.name || `导入分类 ${idx + 1}`;
        if (existingNames.has(name)) {
          skippedCategories += 1;
          continue;
        }
        const created = await createCategory({
          name,
          description: item.description || null,
          sort_order: baseOrder + idx,
          is_admin_only: item.is_admin_only ?? false,
        });
        existingNames.add(name);
        createdCount += 1;

        if (Array.isArray(item.cards)) {
          const existingCardKeys = new Set<string>();
          for (let cIdx = 0; cIdx < item.cards.length; cIdx += 1) {
            const card = item.cards[cIdx];
            if (!card?.title || !card?.url) continue;
            const cardKey = `${card.title}::${card.url}`;
            if (existingCardKeys.has(cardKey)) continue;
            existingCardKeys.add(cardKey);
            await createContent({
              title: card.title,
              summary: card.description || null,
              category_id: created.id,
              url: card.url,
              icon_url: card.icon || null,
              is_admin_only: card.adminOnly ?? false,
              sort_order: cIdx,
            });
          }
        }
      }
      const summary = `导入完成：新增 ${createdCount} 个分类，跳过 ${skippedCategories} 个重复分类`;
      toast.success(summary);
      loadCategories();
    } catch (error) {
      console.error(error);
      toast.error('导入过程中出现错误');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <input
        type="file"
        accept="application/json"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleImportFileChange}
      />
      <div>
        <h2 
          className="mb-1"
          style={{ color: 'var(--md-sys-color-on-surface)' }}
        >
          分类管理
        </h2>
        <p style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          管理导航分类与网站卡片
        </p>
      </div>

      <Card
        style={{
          background: 'var(--md-sys-color-surface-container-low)',
          borderRadius: 'var(--radius-large)',
          border: '1px solid var(--md-sys-color-outline-variant)',
          boxShadow: 'var(--elevation-1)',
        }}
      >
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle style={{ color: 'var(--md-sys-color-on-surface)' }}>
            分类列表
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleImportClick}
              className="gap-2 border-0"
              style={{
                background: 'linear-gradient(135deg, #0891B2 0%, #3B82F6 100%)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-large)',
                boxShadow: '0 4px 12px rgba(8, 145, 178, 0.3)',
              }}
              disabled={isImporting}
            >
              {isImporting ? '导入中…' : '导入JSON'}
            </Button>
            <Button
              onClick={handleExport}
              disabled={loading || categories.length === 0}
              className="gap-2 border-0"
              style={{
                background: 'linear-gradient(135deg, #EC4899 0%, #FB7185 100%)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-large)',
                boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)',
              }}
            >
              导出JSON
            </Button>
            <Button
              onClick={handleAdd}
              className="gap-2 border-0"
              style={{
                background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-large)',
                boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
              }}
            >
              <Plus className="w-4 h-4" />
              新增分类
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <DndProvider backend={HTML5Backend}>
            <div className="space-y-2">
              {loading && categories.length === 0 && (
                <div
                  className="py-12 text-center rounded-lg border"
                  style={{
                    color: 'var(--md-sys-color-on-surface-variant)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                >
                  正在加载分类信息...
                </div>
              )}
              {categories.map((category, index) => (
                <DraggableCategory
                  key={category.id}
                  category={category}
                  index={index}
                  moveCategory={moveCategory}
                  onDragStart={handleCategoryDragStart}
                  onDragEnd={handleCategoryDragEnd}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggle={handleToggle}
                  isExpanded={expandedCategories.has(category.id)}
                  onUpdateCards={handleUpdateCards}
                  onReload={loadCategories}
                  onCardDrop={handleCardDrop}
                  onCardDragStart={handleCardDragStart}
                  onCardDragEnd={handleCardDragEnd}
                />
              ))}
            </div>
          </DndProvider>
        </CardContent>
      </Card>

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
              {editingCategory ? '编辑分类' : '新增分类'}
            </DialogTitle>
            <DialogDescription style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              {editingCategory ? '修改现有分类名称' : '创建新的导航分类'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="category-name"
                style={{ color: 'var(--md-sys-color-on-surface)' }}
              >
                分类名称 <span style={{ color: 'var(--md-sys-color-error)' }}>*</span>
              </Label>
              <Input
                id="category-name"
                key={editingCategory ? `category-name-${editingCategory.id}` : 'category-new'}
                autoComplete="off"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="例如：效率工具"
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
                htmlFor="category-description"
                style={{ color: 'var(--md-sys-color-on-surface)' }}
              >
                描述
              </Label>
              <Input
                id="category-description"
                key={editingCategory ? `category-desc-${editingCategory.id}` : 'category-desc-new'}
                autoComplete="off"
                value={categoryDescription}
                onChange={(e) => setCategoryDescription(e.target.value)}
                placeholder="用于前台展示的简介"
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
                id="category-admin-only"
                checked={categoryAdminOnly}
                onCheckedChange={(checked) => setCategoryAdminOnly(checked === true)}
              />
              <div>
                <Label
                  htmlFor="category-admin-only"
                  className="cursor-pointer"
                  style={{ color: 'var(--md-sys-color-on-surface)' }}
                >
                  仅管理员可见
                </Label>
                <p
                  className="text-sm mt-1"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                >
                  勾选后，该分类及其卡片只会在管理员登录后显示于前台。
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
              disabled={!categoryName.trim()}
              className="h-10 px-6 border-0 transition-all hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-large)',
                boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
              }}
            >
              {editingCategory ? '保存' : '创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
