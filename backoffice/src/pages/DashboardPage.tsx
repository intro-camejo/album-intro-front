import React, { useState } from 'react';
import { Box, Heading, Text, SimpleGrid, Button, Spinner, Center, VStack, HStack, Badge, Table, IconButton, Flex } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getAnalyticsOverview, getTopUsers, getWeeklyStats, type TopUser } from '../api/analytics';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [packsTablePage, setPacksTablePage] = useState(0);
  const [completionTablePage, setCompletionTablePage] = useState(0);
  const ITEMS_PER_PAGE = 10;

  // Analytics queries
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: getAnalyticsOverview
  });

  const { data: topPacksUsers, isLoading: packsLoading } = useQuery({
    queryKey: ['top-packs-users', packsTablePage],
    queryFn: () => getTopUsers('packs', ITEMS_PER_PAGE, packsTablePage * ITEMS_PER_PAGE)
  });

  const { data: topCompletionUsers, isLoading: completionLoading } = useQuery({
    queryKey: ['top-completion-users', completionTablePage],
    queryFn: () => getTopUsers('completion', ITEMS_PER_PAGE, completionTablePage * ITEMS_PER_PAGE)
  });

  const { data: weeklyStats, isLoading: weeklyLoading } = useQuery({
    queryKey: ['weekly-stats'],
    queryFn: getWeeklyStats
  });

  const handlePacksTablePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < 5) { // Max 50 users (5 pages)
      setPacksTablePage(newPage);
    }
  };

  const handleCompletionTablePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < 5) { // Max 50 users (5 pages)
      setCompletionTablePage(newPage);
    }
  };

  if (overviewLoading) {
    return (
      <Center h="50vh">
        <VStack>
          <Spinner size="xl" color="blue" />
          <Text color="darkBlue">Cargando analíticas...</Text>
        </VStack>
      </Center>
    );
  }

  return (
    <Box maxW="7xl" mx="auto" p={8}>
      <Heading mb={8} textAlign="center" color="darkBlue">Dashboard de Analíticas</Heading>
      
      {/* Analytics Cards */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={2}>
        <Box bg="white" p={6} borderRadius="lg" boxShadow="md" textAlign="center" m={2}>
          <Text fontSize="3xl" fontWeight="bold" color="darkBlue">{overview?.activeStudents || 0}</Text>
          <Text color="blue" fontWeight="medium">Estudiantes Activos</Text>
          <Text fontSize="sm" color="gray.600">Han iniciado sesión al menos una vez</Text>
        </Box>
        
        <Box bg="white" p={6} borderRadius="lg" boxShadow="md" textAlign="center" m={2}>
          <Text fontSize="3xl" fontWeight="bold" color="darkBlue">{overview?.packsDelivered || 0}</Text>
          <Text color="blue" fontWeight="medium">Paquetes Entregados</Text>
          <Text fontSize="sm" color="gray.600">Total de paquetes enviados</Text>
        </Box>
        
        <Box bg="white" p={6} borderRadius="lg" boxShadow="md" textAlign="center" m={2}>
          <Text fontSize="3xl" fontWeight="bold" color="darkBlue">{overview?.packsOpened || 0}</Text>
          <Text color="blue" fontWeight="medium">Paquetes Abiertos</Text>
          <Text fontSize="sm" color="gray.600">Total de paquetes abiertos</Text>
        </Box>
        
        <Box bg="white" p={6} borderRadius="lg" boxShadow="md" textAlign="center" m={2}>
          <Text fontSize="3xl" fontWeight="bold" color="darkBlue">{overview?.averageCompletion || 0}%</Text>
          <Text color="blue" fontWeight="medium">Progreso Promedio</Text>
          <Text fontSize="sm" color="gray.600">Entre estudiantes activos</Text>
        </Box>
      </SimpleGrid>

      {/* Tables Section */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6} mb={2}>
        {/* Top Users by Packs */}
        <Box bg="white" p={6} borderRadius="lg" boxShadow="md" m={2}>
          <Flex justify="space-between" align="center" mb={4}>
            <Heading size="md" color="darkBlue">Top Usuarios - Paquetes Recibidos</Heading>
            {topPacksUsers && topPacksUsers.length === ITEMS_PER_PAGE && packsTablePage < 4 && (
              <HStack>
                <IconButton 
                  aria-label="Página anterior"
                  icon={<HiChevronLeft />}
                  size="sm"
                  bg="darkBlue"
                  color="white"
                  _hover={{ bg: "blue", color: "white" }}
                  onClick={() => handlePacksTablePageChange(packsTablePage - 1)}
                  isDisabled={packsTablePage === 0}
                />
                <Text fontSize="sm">Página {packsTablePage + 1}</Text>
                <IconButton 
                  aria-label="Página siguiente"
                  icon={<HiChevronRight />}
                  size="sm"
                  bg="darkBlue"
                  color="white"
                  _hover={{ bg: "blue", color: "white" }}
                  onClick={() => handlePacksTablePageChange(packsTablePage + 1)}
                  isDisabled={packsTablePage === 4 || !topPacksUsers || topPacksUsers.length < ITEMS_PER_PAGE}
                />
              </HStack>
            )}
          </Flex>
          {packsLoading ? (
            <Center p={8}><Spinner /></Center>
          ) : (
            <Table.Root size="sm">
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader>Rank</Table.ColumnHeader>
                  <Table.ColumnHeader>Estudiante</Table.ColumnHeader>
                  <Table.ColumnHeader>Paquetes</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {topPacksUsers?.map((user: TopUser, index: number) => (
                  <Table.Row key={user.userId}>
                    <Table.Cell>
                      <Badge colorScheme={index < 3 ? 'yellow' : 'gray'}>
                        #{packsTablePage * ITEMS_PER_PAGE + index + 1}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>
                      <Box>
                        <Text fontWeight="medium">{user.nombre} {user.apellido}</Text>
                        <Text fontSize="xs" color="gray.600">{user.email}</Text>
                      </Box>
                    </Table.Cell>
                    <Table.Cell>
                      <Text fontWeight="bold" color="blue">{user.packsReceived}</Text>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          )}
        </Box>

        {/* Top Users by Completion */}
        <Box bg="white" p={6} borderRadius="lg" boxShadow="md" m={2}>
          <Flex justify="space-between" align="center" mb={4}>
            <Heading size="md" color="darkBlue">Top Usuarios - Progreso</Heading>
            {topCompletionUsers && topCompletionUsers.length === ITEMS_PER_PAGE && completionTablePage < 4 && (
              <HStack>
                <IconButton 
                  aria-label="Página anterior"
                  icon={<HiChevronLeft />}
                  size="sm"
                  bg="darkBlue"
                  color="white"
                  _hover={{ bg: "blue", color: "white" }}
                  onClick={() => handleCompletionTablePageChange(completionTablePage - 1)}
                  isDisabled={completionTablePage === 0}
                />
                <Text fontSize="sm">Página {completionTablePage + 1}</Text>
                <IconButton 
                  aria-label="Página siguiente"
                  icon={<HiChevronRight />}
                  size="sm"
                  bg="darkBlue"
                  color="white"
                  _hover={{ bg: "blue", color: "white" }}
                  onClick={() => handleCompletionTablePageChange(completionTablePage + 1)}
                  isDisabled={completionTablePage === 4 || !topCompletionUsers || topCompletionUsers.length < ITEMS_PER_PAGE}
                />
              </HStack>
            )}
          </Flex>
          {completionLoading ? (
            <Center p={8}><Spinner /></Center>
          ) : (
            <Table.Root size="sm">
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader>Rank</Table.ColumnHeader>
                  <Table.ColumnHeader>Estudiante</Table.ColumnHeader>
                  <Table.ColumnHeader>Progreso</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {topCompletionUsers?.map((user: TopUser, index: number) => (
                  <Table.Row key={user.userId}>
                    <Table.Cell>
                      <Badge colorScheme={index < 3 ? 'yellow' : 'gray'}>
                        #{completionTablePage * ITEMS_PER_PAGE + index + 1}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>
                      <Box>
                        <Text fontWeight="medium">{user.nombre} {user.apellido}</Text>
                        <Text fontSize="xs" color="gray.600">{user.email}</Text>
                      </Box>
                    </Table.Cell>
                    <Table.Cell>
                      <Text fontWeight="bold" color="green">{user.completionPercentage}%</Text>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          )}
        </Box>
      </SimpleGrid>

      {/* Charts Section */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
        {/* Students per Week Chart */}
        <Box bg="white" p={6} borderRadius="lg" boxShadow="md" m={2}>
          <Heading size="md" mb={4} color="darkBlue">Estudiantes Únicos por Semana</Heading>
          {weeklyLoading ? (
            <Center h="300px"><Spinner /></Center>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyStats?.studentsPerWeek || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip labelFormatter={(value) => `Semana: ${value}`} />
                <Line type="monotone" dataKey="uniqueStudents" stroke="#669BBC" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Box>

        {/* Packs per Week Chart */}
        <Box bg="white" p={6} borderRadius="lg" boxShadow="md" m={2}>
          <Heading size="md" mb={4} color="darkBlue">Paquetes Entregados por Semana</Heading>
          {weeklyLoading ? (
            <Center h="300px"><Spinner /></Center>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyStats?.packsPerWeek || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip labelFormatter={(value) => `Semana: ${value}`} />
                <Line type="monotone" dataKey="packsDelivered" stroke="#C1121F" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Box>
      </SimpleGrid>
    </Box>
  );
};

export default DashboardPage; 