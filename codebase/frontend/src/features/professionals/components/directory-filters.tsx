import Form from 'next/form';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { LANGUAGES, PROFESSIONAL_TYPES, SPECIALTIES } from '@/constants/professionals';
import {
  AVAILABILITY_DAY_OPTIONS,
  type DirectoryFilters,
  GENDER_PREFERENCES,
  hasFilters,
  MAX_FEE_OPTIONS,
} from '@/features/professionals/lib/filters';

type Option = { value: string; label: string };

function FilterSelect({
  name,
  label,
  anyLabel,
  value,
  options,
}: {
  name: keyof DirectoryFilters;
  label: string;
  anyLabel: string;
  value: string | number | undefined;
  options: Option[];
}) {
  const id = `filter-${name}`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} name={name} defaultValue={value ?? ''}>
        <option value="">{anyLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}

/** Submits the filters as query parameters to `/professionals` (works without JavaScript). */
export function DirectoryFiltersForm({ filters }: { filters: DirectoryFilters }) {
  const t = useTranslations('professionals');
  const plain = (value: string) => ({ value, label: value });

  return (
    // The key resets the uncontrolled selects when the URL changes (e.g. "Clear filters").
    <Form
      key={JSON.stringify(filters)}
      action="/professionals"
      aria-label={t('filters.label')}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <FilterSelect
          name="type"
          label={t('filters.type')}
          anyLabel={t('filters.any')}
          value={filters.type}
          options={PROFESSIONAL_TYPES.map((type) => ({ value: type, label: t(`types.${type}`) }))}
        />
        <FilterSelect
          name="specialty"
          label={t('filters.specialty')}
          anyLabel={t('filters.any')}
          value={filters.specialty}
          options={SPECIALTIES.map(plain)}
        />
        <FilterSelect
          name="language"
          label={t('filters.language')}
          anyLabel={t('filters.any')}
          value={filters.language}
          options={LANGUAGES.map(plain)}
        />
        <FilterSelect
          name="gender"
          label={t('filters.gender')}
          anyLabel={t('filters.noPreference')}
          value={filters.gender}
          options={GENDER_PREFERENCES.map((g) => ({ value: g, label: t(`filters.genders.${g}`) }))}
        />
        <FilterSelect
          name="maxFee"
          label={t('filters.maxFee')}
          anyLabel={t('filters.any')}
          value={filters.maxFee}
          options={MAX_FEE_OPTIONS.map((fee) => ({
            value: String(fee),
            label: t('filters.upTo', { fee }),
          }))}
        />
        <FilterSelect
          name="availableWithinDays"
          label={t('filters.availability')}
          anyLabel={t('filters.anyTime')}
          value={filters.availableWithinDays}
          options={AVAILABILITY_DAY_OPTIONS.map((days) => ({
            value: String(days),
            label: t('filters.withinDays', { days }),
          }))}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">{t('filters.apply')}</Button>
        {hasFilters(filters) ? (
          <Button asChild variant="link">
            <Link href="/professionals">{t('filters.clear')}</Link>
          </Button>
        ) : null}
      </div>
    </Form>
  );
}
