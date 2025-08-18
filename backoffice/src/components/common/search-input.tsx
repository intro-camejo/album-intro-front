import React, { useState, useEffect } from 'react';
import { Input, Box } from '@chakra-ui/react';
import { SEARCH } from '../../constants/ui';

interface SearchInputProps {
  readonly placeholder: string;
  readonly onSearch: (searchTerm: string) => void;
  readonly maxWidth?: keyof typeof SEARCH.INPUT_MAX_WIDTH;
  readonly value?: string;
}

/**
 * Debounced search input component
 */
const SearchInput: React.FC<SearchInputProps> = ({
  placeholder,
  onSearch,
  maxWidth = 'LG',
  value: initialValue = ''
}) => {
  const [searchTerm, setSearchTerm] = useState(initialValue);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(initialValue);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, SEARCH.DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Call onSearch when debounced term changes
  useEffect(() => {
    onSearch(debouncedSearchTerm);
  }, [debouncedSearchTerm, onSearch]);

  // Update local state when value prop changes
  useEffect(() => {
    setSearchTerm(initialValue);
    setDebouncedSearchTerm(initialValue);
  }, [initialValue]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(event.target.value);
  };

  return (
    <Box flex="1" maxW={SEARCH.INPUT_MAX_WIDTH[maxWidth]}>
      <Input
        placeholder={placeholder}
        value={searchTerm}
        onChange={handleInputChange}
        bg="white"
        boxShadow="sm"
        aria-label={placeholder}
      />
    </Box>
  );
};

export default SearchInput;